import { Injectable, Logger } from '@nestjs/common';
import type {
  ConectorExtracao,
  ContextoExtracao,
  ResultadoExtracao,
} from './conector-extracao.interface';

interface MetaPageResponse {
  name?: string;
  about?: string;
  phone?: string;
  emails?: string[];
  website?: string;
  category?: string;
  link?: string;
  error?: { message: string };
}

@Injectable()
export class MetaConector implements ConectorExtracao {
  readonly nome = 'meta';
  private readonly logger = new Logger(MetaConector.name);

  async extrair(contexto: ContextoExtracao): Promise<ResultadoExtracao> {
    if (!contexto.metaPageId || !contexto.metaAccessToken) {
      return {
        fonte: this.nome,
        sucesso: false,
        dados: {},
        erro: 'Conexão Meta não configurada.',
      };
    }

    try {
      const campos = [
        'name',
        'about',
        'phone',
        'emails',
        'website',
        'category',
        'link',
      ].join(',');
      const url = `https://graph.facebook.com/v21.0/${contexto.metaPageId}?fields=${campos}&access_token=${encodeURIComponent(contexto.metaAccessToken)}`;

      const resposta = await fetch(url);
      const dados = (await resposta.json()) as MetaPageResponse;

      if (!resposta.ok || dados.error) {
        return {
          fonte: this.nome,
          sucesso: false,
          dados: {},
          erro: dados.error?.message ?? `HTTP ${resposta.status}`,
        };
      }

      return {
        fonte: this.nome,
        sucesso: true,
        dados: {
          nome: dados.name,
          sobre: dados.about,
          telefone: dados.phone,
          emails: dados.emails ?? [],
          site: dados.website,
          categoriaMeta: dados.category,
          link: dados.link,
        },
      };
    } catch (erro) {
      const mensagem =
        erro instanceof Error ? erro.message : 'Falha na Graph API.';
      this.logger.warn(`Meta page ${contexto.metaPageId}: ${mensagem}`);
      return {
        fonte: this.nome,
        sucesso: false,
        dados: {},
        erro: mensagem,
      };
    }
  }
}
