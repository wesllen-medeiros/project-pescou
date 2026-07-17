import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EmpresaProspectadaRepository } from '../../empresas-prospectadas/empresa-prospectada.repository';
import { LeadRepository } from '../../leads/lead.repository';
import { EnriquecimentoService } from '../enriquecimento.service';
import {
  EnriquecimentoFilaService,
  type MensagemEnriquecimento,
} from './enriquecimento-fila.service';

/**
 * Worker que processa mensagens da fila (inline ou push Pub/Sub via HTTP futuro).
 * Em Cloud Run, o mesmo serviço pode expor um endpoint de push; aqui o modo inline
 * e o fallback Pub/Sub → inline cobrem local e Bootstrap.
 */
@Injectable()
export class EnriquecimentoWorkerService implements OnModuleInit {
  private readonly logger = new Logger(EnriquecimentoWorkerService.name);

  constructor(
    private readonly filaService: EnriquecimentoFilaService,
    private readonly enriquecimentoService: EnriquecimentoService,
    private readonly empresaProspectadaRepository: EmpresaProspectadaRepository,
    private readonly leadRepository: LeadRepository,
    private readonly configService: ConfigService,
  ) {}

  onModuleInit(): void {
    this.filaService.registrarProcessador((mensagem) =>
      this.processar(mensagem),
    );
    this.logger.log(
      `Worker enriquecimento registrado (fila=${this.configService.get('ENRIQUECIMENTO_FILA') ?? 'inline'})`,
    );
  }

  async processar(mensagem: MensagemEnriquecimento): Promise<void> {
    this.logger.log(
      `Processando enriquecimento ${mensagem.tipo}=${mensagem.id} tenant=${mensagem.tenantId}`,
    );

    if (mensagem.tipo === 'empresa') {
      const empresa =
        await this.empresaProspectadaRepository.buscarPorIdETenant(
          mensagem.id,
          mensagem.tenantId,
        );
      if (!empresa) {
        this.logger.warn(`Empresa ${mensagem.id} não encontrada para worker.`);
        return;
      }
      await this.enriquecimentoService.processarEmpresaInterno(
        empresa,
        mensagem.tenantId,
      );
      return;
    }

    const lead = await this.leadRepository.buscarPorIdETenant(
      mensagem.id,
      mensagem.tenantId,
    );
    if (!lead) {
      this.logger.warn(`Lead ${mensagem.id} não encontrado para worker.`);
      return;
    }
    await this.enriquecimentoService.processarLeadInterno(
      lead,
      mensagem.tenantId,
    );
  }
}
