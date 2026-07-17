import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PapelUsuario } from '../../common/enums/papel-usuario.enum';
import { UsuarioJwt } from '../../common/interfaces/usuario-jwt.interface';
import { CriarExemploDto } from './dtos/exemplo.dto';
import { ExemploMapper } from './mappers/exemplo.mapper';
import { ExemploRepository } from './exemplo.repository';

@Injectable()
export class ExemploService {
  constructor(private readonly exemploRepository: ExemploRepository) {}

  async listar(usuario: UsuarioJwt) {
    const tenantId = this.obterTenantId(usuario);
    const itens = await this.exemploRepository.buscarPorTenant(tenantId);
    return ExemploMapper.toResponseList(itens);
  }

  async criar(dto: CriarExemploDto, usuario: UsuarioJwt) {
    const tenantId = this.obterTenantId(usuario);

    const item = this.exemploRepository.create({
      tenantId,
      titulo: dto.titulo,
      descricao: dto.descricao ?? null,
    });

    const salvo = await this.exemploRepository.save(item);
    return ExemploMapper.toResponse(salvo);
  }

  async buscarPorId(id: string, usuario: UsuarioJwt) {
    const tenantId = this.obterTenantId(usuario);
    const item = await this.exemploRepository.buscarPorIdETenant(id, tenantId);

    if (!item) {
      throw new NotFoundException('Item não encontrado.');
    }

    return ExemploMapper.toResponse(item);
  }

  private obterTenantId(usuario: UsuarioJwt): string {
    if (usuario.papel === PapelUsuario.ADMIN_PLATAFORMA) {
      throw new ForbiddenException(
        'Admin da plataforma deve operar via tenant explícito neste microserviço.',
      );
    }

    if (!usuario.tenantId) {
      throw new ForbiddenException('Usuário sem tenant associado.');
    }

    return usuario.tenantId;
  }
}
