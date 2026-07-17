import { Injectable, NotFoundException } from '@nestjs/common';
import {
  obterTenantIdComercial,
  validarPapeisComercial,
} from '../../../common/helpers/comercial-scope.helper';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import { LeadRepository } from '../leads/lead.repository';
import { AtualizarFollowUpDto, CriarFollowUpDto } from './dtos/follow-up.dto';
import { FollowUpRepository } from './follow-up.repository';
import { FollowUpMapper } from './mappers/follow-up.mapper';

@Injectable()
export class FollowUpService {
  constructor(
    private readonly followUpRepository: FollowUpRepository,
    private readonly leadRepository: LeadRepository,
  ) {}

  async listar(usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const followUps = await this.followUpRepository.buscarPorTenant(tenantId);
    return FollowUpMapper.toResponseList(followUps);
  }

  async listarPorLead(leadId: string, usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);

    const lead = await this.leadRepository.buscarPorIdETenant(leadId, tenantId);
    if (!lead) {
      throw new NotFoundException('Lead não encontrado.');
    }

    const followUps = await this.followUpRepository.buscarPorLead(
      leadId,
      tenantId,
    );
    return FollowUpMapper.toResponseList(followUps);
  }

  async criar(dto: CriarFollowUpDto, usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);

    const lead = await this.leadRepository.buscarPorIdETenant(
      dto.leadId,
      tenantId,
    );
    if (!lead) {
      throw new NotFoundException('Lead não encontrado.');
    }

    const followUp = this.followUpRepository.create({
      tenantId,
      leadId: dto.leadId,
      titulo: dto.titulo,
      descricao: dto.descricao ?? null,
      dataPrevista: new Date(dto.dataPrevista),
      concluido: false,
      sugeridoPorIa: dto.sugeridoPorIa ?? false,
      responsavelId: dto.responsavelId ?? usuario.userId,
    });

    const salvo = await this.followUpRepository.save(followUp);
    const completo = await this.followUpRepository.buscarPorIdETenant(
      salvo.id,
      tenantId,
    );

    return FollowUpMapper.toResponse(completo!);
  }

  async atualizar(id: string, dto: AtualizarFollowUpDto, usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const followUp = await this.followUpRepository.buscarPorIdETenant(
      id,
      tenantId,
    );

    if (!followUp) {
      throw new NotFoundException('Follow-up não encontrado.');
    }

    if (dto.titulo !== undefined) followUp.titulo = dto.titulo;
    if (dto.descricao !== undefined) followUp.descricao = dto.descricao;
    if (dto.dataPrevista !== undefined) {
      followUp.dataPrevista = new Date(dto.dataPrevista);
    }
    if (dto.concluido !== undefined) followUp.concluido = dto.concluido;
    if (dto.responsavelId !== undefined) {
      followUp.responsavelId = dto.responsavelId;
    }

    const salvo = await this.followUpRepository.save(followUp);
    return FollowUpMapper.toResponse(salvo);
  }
}
