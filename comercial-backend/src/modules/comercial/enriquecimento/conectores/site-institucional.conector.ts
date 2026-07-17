import { Injectable, Logger } from '@nestjs/common';
import { validarUrlSegura } from '../../../../common/helpers/url-segura.helper';
import type {
  ConectorExtracao,
  ContextoExtracao,
  ResultadoExtracao,
} from './conector-extracao.interface';

const TIMEOUT_MS = 8000;
const TAMANHO_MAX_HTML = 500_000;

@Injectable()
export class SiteInstitucionalConector implements ConectorExtracao {
  readonly nome = 'site';
  private readonly logger = new Logger(SiteInstitucionalConector.name);

  async extrair(contexto: ContextoExtracao): Promise<ResultadoExtracao> {
    if (!contexto.siteUrl) {
      return {
        fonte: this.nome,
        sucesso: false,
        dados: {},
        erro: 'URL do site não informada.',
      };
    }

    try {
      const url = await validarUrlSegura(contexto.siteUrl);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

      const resposta = await fetch(url.toString(), {
        signal: controller.signal,
        headers: { 'User-Agent': 'PescouBot/1.0 (+enriquecimento)' },
        redirect: 'follow',
      });
      clearTimeout(timeout);

      if (!resposta.ok) {
        return {
          fonte: this.nome,
          sucesso: false,
          dados: {},
          erro: `HTTP ${resposta.status}`,
        };
      }

      const html = (await resposta.text()).slice(0, TAMANHO_MAX_HTML);
      const titulo = this.extrairTag(html, 'title');
      const descricao =
        this.extrairMeta(html, 'description') ??
        this.extrairMeta(html, 'og:description');
      const emails = this.extrairEmails(html);
      const telefones = this.extrairTelefones(html);

      return {
        fonte: this.nome,
        sucesso: true,
        dados: {
          url: url.toString(),
          titulo,
          descricao,
          emails,
          telefones,
          trecho: this.limparHtml(html).slice(0, 2000),
        },
      };
    } catch (erro) {
      const mensagem =
        erro instanceof Error ? erro.message : 'Falha ao acessar site.';
      this.logger.warn(`Site ${contexto.siteUrl}: ${mensagem}`);
      return {
        fonte: this.nome,
        sucesso: false,
        dados: {},
        erro: mensagem,
      };
    }
  }

  private extrairTag(html: string, tag: string): string | null {
    const match = html.match(
      new RegExp(`<${tag}[^>]*>([^<]*)</${tag}>`, 'i'),
    );
    return match?.[1]?.trim() ?? null;
  }

  private extrairMeta(html: string, nome: string): string | null {
    const match = html.match(
      new RegExp(
        `<meta[^>]+(?:name|property)=["']${nome}["'][^>]+content=["']([^"']+)["']`,
        'i',
      ),
    );
    return match?.[1]?.trim() ?? null;
  }

  private extrairEmails(html: string): string[] {
    const matches = html.match(
      /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    );
    return [...new Set(matches ?? [])].slice(0, 5);
  }

  private extrairTelefones(html: string): string[] {
    const matches = html.match(
      /(?:\+55\s?)?(?:\(?\d{2}\)?\s?)?\d{4,5}[-.\s]?\d{4}/g,
    );
    return [...new Set(matches ?? [])].slice(0, 5);
  }

  private limparHtml(html: string): string {
    return html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
}
