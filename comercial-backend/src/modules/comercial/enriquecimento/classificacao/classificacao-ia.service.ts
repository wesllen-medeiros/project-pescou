import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PorteEmpresa } from '../../../../common/enums/porte-empresa.enum';
import { TipoEmpresa } from '../../../../common/enums/tipo-empresa.enum';
import { TAXONOMIA_COMERCIAL } from '../../../../database/taxonomia-comercial';

export interface DadosClassificacaoEntrada {
  nome: string;
  ramoTenant: string;
  dadosConsolidados: Record<string, unknown>;
}

export interface ResultadoClassificacao {
  categoria: string;
  subcategoria: string;
  ramo: string;
  tipoEmpresa: TipoEmpresa;
  porte: PorteEmpresa | null;
  scoreFit: number;
  justificativaFit: string;
}

@Injectable()
export class ClassificacaoIaService {
  private readonly logger = new Logger(ClassificacaoIaService.name);
  private bloqueadoAte = 0;
  private avisouBloqueio = false;

  constructor(private readonly configService: ConfigService) {}

  async classificar(
    entrada: DadosClassificacaoEntrada,
  ): Promise<ResultadoClassificacao> {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');

    if (apiKey && !this.estaEmCooldown429()) {
      try {
        return await this.classificarComOpenAi(entrada, apiKey);
      } catch (erro) {
        const mensagem = erro instanceof Error ? erro.message : String(erro);
        if (mensagem.includes('429')) {
          this.ativarCooldown429();
        } else {
          this.logger.warn(
            `Falha na classificação OpenAI, usando heurística: ${mensagem}`,
          );
        }
      }
    }

    return this.classificarHeuristica(entrada);
  }

  private estaEmCooldown429(): boolean {
    if (Date.now() < this.bloqueadoAte) {
      return true;
    }
    if (this.bloqueadoAte > 0) {
      this.bloqueadoAte = 0;
      this.avisouBloqueio = false;
      this.logger.log('Cooldown OpenAI 429 encerrado — retomando chamadas.');
    }
    return false;
  }

  private ativarCooldown429(): void {
    const minutos = Number(
      this.configService.get<string>('OPENAI_COOLDOWN_429_MIN') ?? '10',
    );
    this.bloqueadoAte = Date.now() + Math.max(1, minutos) * 60_000;
    if (!this.avisouBloqueio) {
      this.avisouBloqueio = true;
      this.logger.warn(
        `OpenAI rate limit (429). Usando heurística pelos próximos ${minutos} min (sem novas chamadas).`,
      );
    }
  }

  private async classificarComOpenAi(
    entrada: DadosClassificacaoEntrada,
    apiKey: string,
  ): Promise<ResultadoClassificacao> {
    const categorias = TAXONOMIA_COMERCIAL.map((c) => ({
      id: c.id,
      nome: c.nome,
      subcategorias: c.subcategorias.map((s) => s.id),
    }));

    const prompt = `Classifique a empresa para prospecção comercial B2B.
Tenant ramo: ${entrada.ramoTenant}
Empresa: ${entrada.nome}
Dados: ${JSON.stringify(entrada.dadosConsolidados).slice(0, 4000)}
Categorias válidas: ${JSON.stringify(categorias)}
Responda APENAS JSON: {"categoria":"id","subcategoria":"id","ramo":"texto","tipoEmpresa":"b2b|b2c|b2b2c|marketplace|servicos|industria","porte":"mei|micro|pequena|media|grande|null","scoreFit":0-100,"justificativaFit":"texto"}`;

    const resposta = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.configService.get<string>('OPENAI_MODEL') ?? 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              'Você classifica empresas para fit comercial. Responda somente JSON válido.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.2,
        response_format: { type: 'json_object' },
      }),
    });

    if (!resposta.ok) {
      throw new Error(`OpenAI HTTP ${resposta.status}`);
    }

    const json = (await resposta.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const conteudo = json.choices?.[0]?.message?.content;
    if (!conteudo) {
      throw new Error('Resposta OpenAI vazia.');
    }

    const parsed = JSON.parse(conteudo) as Partial<ResultadoClassificacao>;
    return this.normalizarResultado(parsed, entrada.ramoTenant);
  }

  private classificarHeuristica(
    entrada: DadosClassificacaoEntrada,
  ): ResultadoClassificacao {
    const texto = JSON.stringify(entrada.dadosConsolidados).toLowerCase();
    const nome = entrada.nome.toLowerCase();
    const combinado = `${nome} ${texto}`;

    let categoria = 'outros';
    let subcategoria = 'nao_classificado';
    let tipoEmpresa = TipoEmpresa.SERVICOS;

    if (/software|saas|tech|ti|digital|app|dev/.test(combinado)) {
      categoria = 'tecnologia';
      subcategoria = /saas|software/.test(combinado)
        ? 'saas_b2b'
        : 'software_house';
      tipoEmpresa = TipoEmpresa.B2B;
    } else if (/saúde|clínica|hospital|médic|farmác/.test(combinado)) {
      categoria = 'saude';
      subcategoria = 'clinica';
      tipoEmpresa = TipoEmpresa.B2C;
    } else if (/varejo|loja|e-?commerce|comércio/.test(combinado)) {
      categoria = 'varejo';
      subcategoria = /e-?commerce|online/.test(combinado)
        ? 'ecommerce'
        : 'loja_fisica';
      tipoEmpresa = TipoEmpresa.B2C;
    } else if (/consultor|marketing|contábil|jurídic|serviço/.test(combinado)) {
      categoria = 'servicos';
      subcategoria = 'consultoria';
      tipoEmpresa = TipoEmpresa.B2B;
    } else if (/indústria|fábrica|manufatura|logística/.test(combinado)) {
      categoria = 'industria';
      subcategoria = 'manufatura';
      tipoEmpresa = TipoEmpresa.INDUSTRIA;
    } else if (/escola|educa|curso|treinamento/.test(combinado)) {
      categoria = 'educacao';
      subcategoria = 'curso_livre';
      tipoEmpresa = TipoEmpresa.B2B2C;
    }

    const ramoTenant = entrada.ramoTenant.toLowerCase();
    const ramoEmpresa = this.descreverRamo(categoria, subcategoria);
    const scoreFit = this.calcularScoreFit(ramoTenant, combinado, categoria);

    return {
      categoria,
      subcategoria,
      ramo: ramoEmpresa,
      tipoEmpresa,
      porte: null,
      scoreFit,
      justificativaFit: this.gerarJustificativa(
        entrada.ramoTenant,
        ramoEmpresa,
        scoreFit,
      ),
    };
  }

  private normalizarResultado(
    parsed: Partial<ResultadoClassificacao>,
    ramoTenant: string,
  ): ResultadoClassificacao {
    const categoriaValida = TAXONOMIA_COMERCIAL.some(
      (c) => c.id === parsed.categoria,
    )
      ? (parsed.categoria as string)
      : 'outros';

    const subcategorias =
      TAXONOMIA_COMERCIAL.find((c) => c.id === categoriaValida)
        ?.subcategorias ?? [];
    const subcategoriaValida = subcategorias.some(
      (s) => s.id === parsed.subcategoria,
    )
      ? (parsed.subcategoria as string)
      : subcategorias[0]?.id ?? 'nao_classificado';

    const tipos = Object.values(TipoEmpresa);
    const tipoEmpresa = tipos.includes(parsed.tipoEmpresa as TipoEmpresa)
      ? (parsed.tipoEmpresa as TipoEmpresa)
      : TipoEmpresa.SERVICOS;

    const portes = Object.values(PorteEmpresa);
    const porte =
      parsed.porte && portes.includes(parsed.porte as PorteEmpresa)
        ? (parsed.porte as PorteEmpresa)
        : null;

    const scoreFit = Math.min(
      100,
      Math.max(0, Number(parsed.scoreFit) || 50),
    );

    return {
      categoria: categoriaValida,
      subcategoria: subcategoriaValida,
      ramo: parsed.ramo ?? this.descreverRamo(categoriaValida, subcategoriaValida),
      tipoEmpresa,
      porte,
      scoreFit,
      justificativaFit:
        parsed.justificativaFit ??
        this.gerarJustificativa(ramoTenant, parsed.ramo ?? '', scoreFit),
    };
  }

  private descreverRamo(categoria: string, subcategoria: string): string {
    const cat = TAXONOMIA_COMERCIAL.find((c) => c.id === categoria);
    const sub = cat?.subcategorias.find((s) => s.id === subcategoria);
    return sub ? `${cat?.nome} — ${sub.nome}` : (cat?.nome ?? 'Não classificado');
  }

  private calcularScoreFit(
    ramoTenant: string,
    textoEmpresa: string,
    categoria: string,
  ): number {
    const palavrasTenant = ramoTenant
      .toLowerCase()
      .split(/[\s,/]+/)
      .filter((p) => p.length > 2);
    let matches = 0;
    for (const palavra of palavrasTenant) {
      if (textoEmpresa.includes(palavra)) matches++;
    }

    const mapaRamoCategoria: Record<string, string> = {
      tecnologia: 'tecnologia',
      software: 'tecnologia',
      saúde: 'saude',
      saude: 'saude',
      varejo: 'varejo',
      comercio: 'varejo',
      educação: 'educacao',
      educacao: 'educacao',
    };

    for (const [termo, cat] of Object.entries(mapaRamoCategoria)) {
      if (ramoTenant.includes(termo) && categoria === cat) {
        matches += 2;
      }
    }

    const base = Math.min(100, 40 + matches * 15);
    return Math.round(base);
  }

  private gerarJustificativa(
    ramoTenant: string,
    ramoEmpresa: string,
    score: number,
  ): string {
    if (score >= 70) {
      return `${ramoEmpresa} — alto fit para tenant de ${ramoTenant}.`;
    }
    if (score >= 40) {
      return `${ramoEmpresa} — fit moderado para ${ramoTenant}; avaliar contato.`;
    }
    return `${ramoEmpresa} — baixo fit com ${ramoTenant}.`;
  }
}
