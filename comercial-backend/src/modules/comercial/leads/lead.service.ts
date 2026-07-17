import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PapelUsuario } from '../../../common/enums/papel-usuario.enum';
import { StatusEnriquecimento } from '../../../common/enums/status-enriquecimento.enum';
import { StatusQualificacao } from '../../../common/enums/status-qualificacao.enum';
import {
  obterTenantIdComercial,
  validarPapeisComercial,
} from '../../../common/helpers/comercial-scope.helper';
import type { UsuarioJwt } from '../../../common/interfaces/usuario-jwt.interface';
import { EstagioFunilRepository } from '../estagios-funil/estagio-funil.repository';
import {
  AprovarContatoLeadDto,
  AtualizarLeadDto,
  CriarLeadDto,
  ListarLeadsQueryDto,
  MoverLeadEstagioDto,
  QualificarLeadDto,
} from './dtos/lead.dto';
import { LeadRepository } from './lead.repository';
import { LeadMapper } from './mappers/lead.mapper';

@Injectable()
export class LeadService {
  constructor(
    private readonly leadRepository: LeadRepository,
    private readonly estagioFunilRepository: EstagioFunilRepository,
  ) {}

  async listar(query: ListarLeadsQueryDto, usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);

    const leads = await this.leadRepository.buscarPorTenant(tenantId, query);
    return LeadMapper.toResponseList(leads);
  }

  async buscarPorId(id: string, usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const lead = await this.leadRepository.buscarPorIdETenant(id, tenantId);

    if (!lead) {
      throw new NotFoundException('Lead não encontrado.');
    }

    return LeadMapper.toResponse(lead);
  }

  async criar(dto: CriarLeadDto, usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);

    let estagioFunilId = dto.estagioFunilId;
    if (estagioFunilId) {
      const estagio = await this.estagioFunilRepository.buscarPorIdETenant(
        estagioFunilId,
        tenantId,
      );
      if (!estagio) {
        throw new NotFoundException('Estágio do funil não encontrado.');
      }
    } else {
      const primeiro =
        await this.estagioFunilRepository.buscarPrimeiroPorTenant(tenantId);
      if (!primeiro) {
        throw new NotFoundException(
          'Nenhum estágio configurado. Configure o funil antes de criar leads.',
        );
      }
      estagioFunilId = primeiro.id;
    }

    const lead = this.leadRepository.create({
      tenantId,
      estagioFunilId,
      nomeEmpresa: dto.nomeEmpresa,
      nomeContato: dto.nomeContato ?? null,
      email: dto.email ?? null,
      telefone: dto.telefone ?? null,
      cargo: dto.cargo ?? null,
      origem: dto.origem,
      responsavelId: dto.responsavelId ?? usuario.userId,
      dadosRedes: dto.dadosRedes ?? {},
      observacoes: dto.observacoes ?? null,
      statusQualificacao: StatusQualificacao.PENDENTE,
      statusEnriquecimento: StatusEnriquecimento.PENDENTE,
      dadosEnriquecimento: {},
      aprovadoContato: false,
    });

    const salvo = await this.leadRepository.save(lead);
    const completo = await this.leadRepository.buscarPorIdETenant(
      salvo.id,
      tenantId,
    );

    return LeadMapper.toResponse(completo!);
  }

  async atualizar(id: string, dto: AtualizarLeadDto, usuario: UsuarioJwt) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const lead = await this.leadRepository.buscarPorIdETenant(id, tenantId);

    if (!lead) {
      throw new NotFoundException('Lead não encontrado.');
    }

    Object.assign(lead, {
      nomeEmpresa: dto.nomeEmpresa ?? lead.nomeEmpresa,
      nomeContato: dto.nomeContato ?? lead.nomeContato,
      email: dto.email ?? lead.email,
      telefone: dto.telefone ?? lead.telefone,
      cargo: dto.cargo ?? lead.cargo,
      responsavelId: dto.responsavelId ?? lead.responsavelId,
      dadosRedes: dto.dadosRedes ?? lead.dadosRedes,
      observacoes: dto.observacoes ?? lead.observacoes,
    });

    const salvo = await this.leadRepository.save(lead);
    return LeadMapper.toResponse(salvo);
  }

  async moverEstagio(
    id: string,
    dto: MoverLeadEstagioDto,
    usuario: UsuarioJwt,
  ) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const lead = await this.leadRepository.buscarPorIdETenant(id, tenantId);

    if (!lead) {
      throw new NotFoundException('Lead não encontrado.');
    }

    const estagio = await this.estagioFunilRepository.buscarPorIdETenant(
      dto.estagioFunilId,
      tenantId,
    );

    if (!estagio) {
      throw new NotFoundException('Estágio do funil não encontrado.');
    }

    lead.estagioFunilId = dto.estagioFunilId;
    const salvo = await this.leadRepository.save(lead);
    return LeadMapper.toResponse(salvo);
  }

  async qualificar(id: string, dto: QualificarLeadDto, usuario: UsuarioJwt) {
    this.validarGestao(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const lead = await this.leadRepository.buscarPorIdETenant(id, tenantId);

    if (!lead) {
      throw new NotFoundException('Lead não encontrado.');
    }

    lead.scoreQualificacao = dto.scoreQualificacao;
    lead.statusQualificacao = dto.statusQualificacao;
    const salvo = await this.leadRepository.save(lead);
    return LeadMapper.toResponse(salvo);
  }

  async aprovarContato(
    id: string,
    dto: AprovarContatoLeadDto,
    usuario: UsuarioJwt,
  ) {
    validarPapeisComercial(usuario);
    const tenantId = obterTenantIdComercial(usuario);
    const lead = await this.leadRepository.buscarPorIdETenant(id, tenantId);

    if (!lead) {
      throw new NotFoundException('Lead não encontrado.');
    }

    lead.aprovadoContato = dto.aprovadoContato;
    const salvo = await this.leadRepository.save(lead);
    return LeadMapper.toResponse(salvo);
  }

  private validarGestao(usuario: UsuarioJwt): void {
    const papeis = [PapelUsuario.ADMIN_TENANT, PapelUsuario.GESTOR_COMERCIAL];
    if (!papeis.includes(usuario.papel)) {
      throw new ForbiddenException('Sem permissão para qualificar leads.');
    }
  }
}
