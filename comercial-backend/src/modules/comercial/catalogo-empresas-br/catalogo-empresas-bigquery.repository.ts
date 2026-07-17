import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  CatalogoEmpresasRepositoryPort,
  EmpresaCatalogoBr,
  FiltrosCatalogoEmpresas,
} from './interfaces/catalogo-empresas.interface';

/**
 * Consulta BigQuery com filtros obrigatórios de custo (UF/CNAE quando possível).
 * Requer @google-cloud/bigquery instalado e ADC/credentials.
 */
@Injectable()
export class CatalogoEmpresasBigQueryRepository
  implements CatalogoEmpresasRepositoryPort
{
  private readonly logger = new Logger(CatalogoEmpresasBigQueryRepository.name);

  constructor(private readonly configService: ConfigService) {}

  async buscar(filtros: FiltrosCatalogoEmpresas): Promise<EmpresaCatalogoBr[]> {
    const client = await this.obterClient();
    if (!client) return [];

    const limite = Math.min(filtros.limite ?? 20, 100);
    const offset = filtros.offset ?? 0;
    const maxBytes = Number(
      this.configService.get<string>('CATALOGO_BQ_MAX_BYTES') ?? '104857600',
    );

    const dataset =
      this.configService.get<string>('CATALOGO_BQ_DATASET') ?? 'empresas_br_dev';
    const table =
      this.configService.get<string>('CATALOGO_BQ_TABLE') ??
      'estabelecimentos_ativos';
    const project = this.configService.get<string>('CATALOGO_BQ_PROJECT');
    const tabelaFq = project
      ? `\`${project}.${dataset}.${table}\``
      : `\`${dataset}.${table}\``;

    const where: string[] = [`situacao_cadastral = '02'`];
    const params: Record<string, string | number> = {
      limite,
      offset,
    };

    if (filtros.uf) {
      where.push('uf = @uf');
      params.uf = filtros.uf.toUpperCase();
    }
    if (filtros.cnae) {
      where.push('STARTS_WITH(cnae_principal, @cnae)');
      params.cnae = filtros.cnae;
    }
    if (filtros.cnaePrefixos?.length) {
      const partes = filtros.cnaePrefixos.map((_, i) => {
        const key = `cnaeP${i}`;
        params[key] = filtros.cnaePrefixos![i];
        return `STARTS_WITH(cnae_principal, @${key})`;
      });
      where.push(`(${partes.join(' OR ')})`);
    }
    if (filtros.porte) {
      where.push('porte = @porte');
      params.porte = filtros.porte;
    }
    if (filtros.municipio) {
      where.push('UPPER(municipio) = @municipio');
      params.municipio = filtros.municipio.toUpperCase();
    }
    if (filtros.busca) {
      where.push(
        '(LOWER(razao_social) LIKE @busca OR LOWER(nome_fantasia) LIKE @busca OR cnpj LIKE @buscaCnpj)',
      );
      params.busca = `%${filtros.busca.toLowerCase()}%`;
      params.buscaCnpj = `%${filtros.busca.replace(/\D/g, '')}%`;
    }

    const sql = `
      SELECT
        cnpj, razao_social, nome_fantasia, situacao_cadastral,
        cnae_principal, uf, municipio, email, telefone_1, porte,
        logradouro, numero, bairro, cep, capital_social
      FROM ${tabelaFq}
      WHERE ${where.join(' AND ')}
      ORDER BY razao_social
      LIMIT @limite OFFSET @offset
    `;

    try {
      const [rows] = await client.query({
        query: sql,
        params,
        maximumBytesBilled: String(maxBytes),
      });
      return (rows as Record<string, unknown>[]).map((row) =>
        this.mapearLinha(row),
      );
    } catch (erro) {
      this.logger.error(
        `Falha na consulta BigQuery: ${erro instanceof Error ? erro.message : erro}`,
        erro instanceof Error ? erro.stack : undefined,
      );
      throw erro;
    }
  }

  async buscarPorCnpj(cnpj: string): Promise<EmpresaCatalogoBr | null> {
    const resultados = await this.buscar({
      busca: cnpj.replace(/\D/g, ''),
      limite: 1,
    });
    const normalizado = cnpj.replace(/\D/g, '');
    return resultados.find((e) => e.cnpj === normalizado) ?? resultados[0] ?? null;
  }

  private mapearLinha(row: Record<string, unknown>): EmpresaCatalogoBr {
    return {
      cnpj: String(row.cnpj ?? '').replace(/\D/g, ''),
      razaoSocial: (row.razao_social as string) ?? null,
      nomeFantasia: (row.nome_fantasia as string) ?? null,
      situacaoCadastral: String(row.situacao_cadastral ?? '02'),
      cnaePrincipal: (row.cnae_principal as string) ?? null,
      uf: (row.uf as string)?.toUpperCase() ?? null,
      municipio: (row.municipio as string) ?? null,
      email: (row.email as string) ?? null,
      telefone: (row.telefone_1 as string) ?? null,
      porte: (row.porte as string) ?? null,
      logradouro: (row.logradouro as string) ?? null,
      numero: (row.numero as string) ?? null,
      bairro: (row.bairro as string) ?? null,
      cep: (row.cep as string) ?? null,
      capitalSocial: (row.capital_social as string) ?? null,
    };
  }

  private async obterClient(): Promise<{
    query: (opts: Record<string, unknown>) => Promise<[unknown[]]>;
  } | null> {
    try {
      // Dynamic import: optional dependency
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { BigQuery } = require('@google-cloud/bigquery') as {
        BigQuery: new (opts?: { projectId?: string }) => {
          query: (opts: Record<string, unknown>) => Promise<[unknown[]]>;
        };
      };
      const projectId = this.configService.get<string>('CATALOGO_BQ_PROJECT');
      return new BigQuery(projectId ? { projectId } : undefined);
    } catch {
      this.logger.warn(
        '@google-cloud/bigquery não instalado. Instale para CATALOGO_EMPRESAS_MODE=bigquery.',
      );
      return null;
    }
  }
}
