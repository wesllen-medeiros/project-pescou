import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PapelUsuario } from '../../common/enums/papel-usuario.enum';
import { UsuarioJwt } from '../../common/interfaces/usuario-jwt.interface';
import { TenantRepository } from '../tenants/tenant.repository';
import { UsuarioMapper } from '../usuarios/mappers/usuario.mapper';
import { UsuarioRepository } from '../usuarios/usuario.repository';
import { LoginDto } from './dtos/login.dto';

export interface LoginResponse {
  accessToken: string;
  usuario: ReturnType<typeof UsuarioMapper.toResponse>;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usuarioRepository: UsuarioRepository,
    private readonly tenantRepository: TenantRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(dto: LoginDto): Promise<LoginResponse> {
    const usuario = await this.usuarioRepository.buscarPorEmailComSenha(
      dto.email,
    );

    if (!usuario) {
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    const senhaValida = await bcrypt.compare(dto.senha, usuario.senhaHash);

    if (!senhaValida) {
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    const payload: UsuarioJwt = {
      userId: usuario.id,
      tenantId: usuario.tenantId,
      email: usuario.email,
      papel: usuario.papel,
    };

    const accessToken = await this.jwtService.signAsync(payload);
    const modulosHabilitados = await this.obterModulosDoUsuario(usuario.tenantId);

    return {
      accessToken,
      usuario: UsuarioMapper.toResponse(usuario, modulosHabilitados),
    };
  }

  async buscarPerfil(usuarioLogado: UsuarioJwt) {
    const usuario = await this.usuarioRepository.buscarPorId(
      usuarioLogado.userId,
    );

    if (!usuario) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    return UsuarioMapper.toResponse(
      usuario,
      await this.obterModulosDoUsuario(usuario.tenantId),
    );
  }

  private async obterModulosDoUsuario(
    tenantId: string | null,
  ): Promise<string[]> {
    if (!tenantId) {
      return ['plataforma'];
    }

    try {
      const tenant = await this.tenantRepository.buscarPorId(tenantId);
      if (tenant?.modulosHabilitados?.length) {
        return tenant.modulosHabilitados;
      }
      return ['comercial'];
    } catch {
      return ['comercial'];
    }
  }

  obterExpiracaoJwt(): string {
    return this.configService.getOrThrow<string>('JWT_EXPIRES_IN');
  }
}
