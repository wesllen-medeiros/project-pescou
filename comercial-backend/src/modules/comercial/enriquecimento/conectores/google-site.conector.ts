import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  ConectorExtracao,
  ContextoExtracao,
  ResultadoExtracao,
} from './conector-extracao.interface';

/**
 * Busca site oficial via Google Custom Search (JSON API).
 * Sem GOOGLE_CSE_API_KEY / GOOGLE_CSE_CX: retorna sucesso parcial sem dados (não falha o pipeline).
 */
@Injectable()
export class GoogleSiteConector implements ConectorExtracao {
  readonly nome = 'google_site';
  private readonly logger = new Logger(GoogleSiteConector.name);

  constructor(private readonly configService: ConfigService) {}

  async extrair(contexto: ContextoExtracao): Promise<ResultadoExtracao> {
    const apiKey = this.configService.get<string>('GOOGLE_CSE_API_KEY');
    const cx = this.configService.get<string>('GOOGLE_CSE_CX');

    if (!apiKey || !cx) {
      return {
        fonte: this.nome,
        sucesso: false,
        dados: { motivo: 'credenciais_ausentes' },
        erro: 'GOOGLE_CSE_API_KEY ou GOOGLE_CSE_CX não configurados.',
      };
    }

    if (contexto.siteUrl) {
      return {
        fonte: this.nome,
        sucesso: true,
        dados: {
          siteUrl: contexto.siteUrl,
          origem: 'ja_conhecido',
        },
      };
    }

    const query = `${contexto.nome} site oficial empresa Brasil`;
    const url = new URL('https://www.googleapis.com/customsearch/v1');
    url.searchParams.set('key', apiKey);
    url.searchParams.set('cx', cx);
    url.searchParams.set('q', query);
    url.searchParams.set('num', '3');

    try {
      const resposta = await fetch(url.toString(), {
        signal: AbortSignal.timeout(10000),
      });
      if (!resposta.ok) {
        const corpo = await resposta.text();
        this.logger.warn(`Google CSE HTTP ${resposta.status}: ${corpo.slice(0, 200)}`);
        return {
          fonte: this.nome,
          sucesso: false,
          dados: {},
          erro: `HTTP ${resposta.status}`,
        };
      }

      const json = (await resposta.json()) as {
        items?: { link?: string; title?: string; displayLink?: string }[];
      };
      const items = json.items ?? [];
      const primeiro = items[0];
      const siteUrl = primeiro?.link ?? null;

      return {
        fonte: this.nome,
        sucesso: Boolean(siteUrl),
        dados: {
          siteUrl,
          titulo: primeiro?.title ?? null,
          dominio: primeiro?.displayLink ?? null,
          candidatos: items.map((i) => ({
            link: i.link,
            title: i.title,
          })),
        },
      };
    } catch (erro) {
      this.logger.warn(
        `Falha Google CSE: ${erro instanceof Error ? erro.message : erro}`,
      );
      return {
        fonte: this.nome,
        sucesso: false,
        dados: {},
        erro: erro instanceof Error ? erro.message : String(erro),
      };
    }
  }
}
