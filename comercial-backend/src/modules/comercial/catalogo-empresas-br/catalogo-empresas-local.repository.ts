import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type {
  CatalogoEmpresasRepositoryPort,
  EmpresaCatalogoBr,
  FiltrosCatalogoEmpresas,
} from './interfaces/catalogo-empresas.interface';

interface EmpresaSampleJson {
  cnpj: string;
  razao_social?: string | null;
  nome_fantasia?: string | null;
  situacao_cadastral?: string;
  cnae_principal?: string | null;
  uf?: string | null;
  municipio?: string | null;
  email?: string | null;
  telefone_1?: string | null;
  porte?: string | null;
  logradouro?: string | null;
  numero?: string | null;
  bairro?: string | null;
  cep?: string | null;
  capital_social?: string | null;
}

@Injectable()
export class CatalogoEmpresasLocalRepository
  implements CatalogoEmpresasRepositoryPort, OnModuleInit
{
  private readonly logger = new Logger(CatalogoEmpresasLocalRepository.name);
  private empresas: EmpresaCatalogoBr[] = [];

  constructor(private readonly configService: ConfigService) {}

  onModuleInit(): void {
    const candidatos = [
      this.configService.get<string>('CATALOGO_EMPRESAS_SAMPLE_PATH'),
      resolve(process.cwd(), 'data/empresas-br-sample/empresas-ativas.json'),
      resolve('/app/data/empresas-br-sample/empresas-ativas.json'),
      resolve(
        process.cwd(),
        '../data/empresas-br-sample/empresas-ativas.json',
      ),
    ].filter((p): p is string => Boolean(p));

    for (const caminho of candidatos) {
      try {
        const raw = JSON.parse(readFileSync(caminho, 'utf8')) as {
          empresas?: EmpresaSampleJson[];
        };
        this.empresas = (raw.empresas ?? [])
          .filter((e) => String(e.situacao_cadastral ?? '02') === '02')
          .map((e) => this.mapear(e));
        this.logger.log(
          `Catálogo local carregado: ${this.empresas.length} empresas ativas (${caminho})`,
        );
        return;
      } catch {
        // tenta próximo caminho
      }
    }

    this.logger.warn(
      `Não foi possível carregar fixture do catálogo. Tentou: ${candidatos.join(' | ')}. Buscas locais retornarão vazio.`,
    );
    this.empresas = [];
  }

  async buscar(filtros: FiltrosCatalogoEmpresas): Promise<EmpresaCatalogoBr[]> {
    const limite = Math.min(filtros.limite ?? 20, 500);
    const offset = filtros.offset ?? 0;
    const uf = filtros.uf?.toUpperCase();
    const cnae = filtros.cnae;
    const porte = filtros.porte;
    const municipio = filtros.municipio?.toUpperCase();
    const busca = filtros.busca?.toLowerCase();

    const cnaePrefixos = [
      ...(filtros.cnaePrefixos ?? []),
      ...(cnae ? [cnae] : []),
    ].filter(Boolean);

    const filtradas = this.empresas.filter((e) => {
      if (uf && e.uf !== uf) return false;
      if (cnaePrefixos.length) {
        const codigo = e.cnaePrincipal ?? '';
        const bate = cnaePrefixos.some(
          (p) => codigo === p || codigo.startsWith(p),
        );
        if (!bate) return false;
      }
      if (porte && e.porte !== porte) return false;
      if (municipio && e.municipio?.toUpperCase() !== municipio) return false;
      if (busca) {
        const alvo =
          `${e.razaoSocial ?? ''} ${e.nomeFantasia ?? ''} ${e.cnpj}`.toLowerCase();
        if (!alvo.includes(busca)) return false;
      }
      return true;
    });

    return filtradas.slice(offset, offset + limite);
  }

  async buscarPorCnpj(cnpj: string): Promise<EmpresaCatalogoBr | null> {
    const normalizado = cnpj.replace(/\D/g, '');
    return this.empresas.find((e) => e.cnpj === normalizado) ?? null;
  }

  private mapear(e: EmpresaSampleJson): EmpresaCatalogoBr {
    return {
      cnpj: String(e.cnpj).replace(/\D/g, ''),
      razaoSocial: e.razao_social ?? null,
      nomeFantasia: e.nome_fantasia ?? null,
      situacaoCadastral: String(e.situacao_cadastral ?? '02'),
      cnaePrincipal: e.cnae_principal ?? null,
      uf: e.uf?.toUpperCase() ?? null,
      municipio: e.municipio ?? null,
      email: e.email ?? null,
      telefone: e.telefone_1 ?? null,
      porte: e.porte ?? null,
      logradouro: e.logradouro ?? null,
      numero: e.numero ?? null,
      bairro: e.bairro ?? null,
      cep: e.cep ?? null,
      capitalSocial: e.capital_social ?? null,
    };
  }
}
