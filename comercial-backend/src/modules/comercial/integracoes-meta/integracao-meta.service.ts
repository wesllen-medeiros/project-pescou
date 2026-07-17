import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PapelUsuario } from '../../../common/enums/papel-usuario.enum';
import { StatusConexaoMeta } from '../../../common/enums/status-conexao-meta.enum';
import { criptografarToken } from '../../../common/helpers/criptografia-token.helper';
import {
  obterTenantIdComercial,
  validarPapeisComercial,
} from '../../../common/helpers/comercial-scope.helper';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import { ConexaoMetaRepository } from './conexao-meta.repository';
import { ConectarMetaDto, MetaOAuthCallbackDto } from './dtos/conexao-meta.dto';
import { ConexaoMetaMapper } from './mappers/conexao-meta.mapper';

interface MetaTokenResponse {
  access_token?: string;
  expires_in?: number;
  error?: { message: string };
}

@Injectable()
export class IntegracaoMetaService {
  constructor(
    private readonly conexaoMetaRepository: ConexaoMetaRepository,
    private readonly configService: ConfigService,
  ) {}

  async obterStatus(usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);

    let conexao = await this.conexaoMetaRepository.buscarPorTenant(tenantId);

    if (!conexao) {
      conexao = await this.conexaoMetaRepository.save(
        this.conexaoMetaRepository.create({
          tenantId,
          status: StatusConexaoMeta.PENDENTE,
        }),
      );
    }

    return ConexaoMetaMapper.toResponse(conexao);
  }

  obterUrlOAuth() {
    const appId = this.configService.get<string>('META_APP_ID');
    const redirectUri =
      this.configService.get<string>('META_OAUTH_REDIRECT_URI') ??
      'http://localhost:3000/comercial/integracoes/meta/callback';

    if (!appId) {
      return {
        url: null,
        mensagem: 'META_APP_ID não configurado.',
      };
    }

    const escopos = [
      'pages_show_list',
      'pages_read_engagement',
      'leads_retrieval',
    ].join(',');

    const params = new URLSearchParams({
      client_id: appId,
      redirect_uri: redirectUri,
      scope: escopos,
      response_type: 'code',
    });

    return {
      url: `https://www.facebook.com/v21.0/dialog/oauth?${params.toString()}`,
      redirectUri,
    };
  }

  async processarOAuthCallback(
    dto: MetaOAuthCallbackDto,
    usuario: UsuarioJwt,
  ) {
    this.validarGestao(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const appId = this.configService.get<string>('META_APP_ID');
    const appSecret = this.configService.get<string>('META_APP_SECRET');
    const redirectUri =
      dto.redirectUri ??
      this.configService.get<string>('META_OAUTH_REDIRECT_URI') ??
      'http://localhost:3000/comercial/integracoes/meta/callback';

    if (!appId || !appSecret) {
      throw new ForbiddenException('Credenciais Meta não configuradas.');
    }

    const params = new URLSearchParams({
      client_id: appId,
      client_secret: appSecret,
      redirect_uri: redirectUri,
      code: dto.code,
    });

    const resposta = await fetch(
      `https://graph.facebook.com/v21.0/oauth/access_token?${params.toString()}`,
    );
    const dados = (await resposta.json()) as MetaTokenResponse;

    if (!resposta.ok || !dados.access_token) {
      throw new ForbiddenException(
        dados.error?.message ?? 'Falha ao obter token Meta.',
      );
    }

    return this.salvarConexao(
      tenantId,
      dados.access_token,
      dados.expires_in,
      undefined,
      undefined,
    );
  }

  async conectar(dto: ConectarMetaDto, usuario: UsuarioJwt) {
    this.validarGestao(usuario);
    const tenantId = obterTenantIdComercial(usuario);

    if (!dto.accessToken) {
      throw new ForbiddenException(
        'Informe accessToken ou use o fluxo OAuth.',
      );
    }

    return this.salvarConexao(
      tenantId,
      dto.accessToken,
      60 * 24 * 60 * 60,
      dto.metaAdAccountId,
      dto.metaPageId,
    );
  }

  async desconectar(usuario: UsuarioJwt) {
    this.validarGestao(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const conexao = await this.conexaoMetaRepository.buscarPorTenant(tenantId);

    if (!conexao) {
      throw new NotFoundException('Conexão Meta não encontrada.');
    }

    conexao.status = StatusConexaoMeta.REVOGADO;
    conexao.tokenCriptografado = null;
    conexao.metaAdAccountId = null;
    conexao.metaPageId = null;
    conexao.expiraEm = null;

    const salvo = await this.conexaoMetaRepository.save(conexao);
    return ConexaoMetaMapper.toResponse(salvo);
  }

  private async salvarConexao(
    tenantId: string,
    accessToken: string,
    expiresInSegundos: number | undefined,
    metaAdAccountId: string | undefined,
    metaPageId: string | undefined,
  ) {
    let conexao = await this.conexaoMetaRepository.buscarPorTenant(tenantId);
    if (!conexao) {
      conexao = this.conexaoMetaRepository.create({ tenantId });
    }

    const segredo = this.configService.get<string>('JWT_SECRET');
    if (!segredo) {
      throw new ForbiddenException('JWT_SECRET não configurado.');
    }

    let pageId = metaPageId ?? conexao.metaPageId;
    if (!pageId) {
      pageId = await this.buscarPrimeiraPagina(accessToken);
    }

    conexao.status = StatusConexaoMeta.CONECTADO;
    conexao.metaAdAccountId = metaAdAccountId ?? conexao.metaAdAccountId;
    conexao.metaPageId = pageId;
    conexao.expiraEm = new Date(
      Date.now() + (expiresInSegundos ?? 60 * 24 * 60 * 60) * 1000,
    );
    conexao.tokenCriptografado = criptografarToken(accessToken, segredo);

    const salvo = await this.conexaoMetaRepository.save(conexao);
    return ConexaoMetaMapper.toResponse(salvo);
  }

  private async buscarPrimeiraPagina(
    accessToken: string,
  ): Promise<string | null> {
    try {
      const resposta = await fetch(
        `https://graph.facebook.com/v21.0/me/accounts?access_token=${encodeURIComponent(accessToken)}`,
      );
      const dados = (await resposta.json()) as {
        data?: { id: string }[];
      };
      return dados.data?.[0]?.id ?? null;
    } catch {
      return null;
    }
  }

  private validarGestao(usuario: UsuarioJwt): void {
    const papeis = [PapelUsuario.ADMIN_TENANT, PapelUsuario.GESTOR_COMERCIAL];
    if (!papeis.includes(usuario.papel)) {
      throw new ForbiddenException('Sem permissão para gerenciar Meta.');
    }
  }
}
