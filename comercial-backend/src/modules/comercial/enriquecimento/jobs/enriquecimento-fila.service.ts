import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface MensagemEnriquecimento {
  tipo: 'empresa' | 'lead';
  id: string;
  tenantId: string;
}

/**
 * Fila de enriquecimento: inline (local/CI) ou Pub/Sub (GCP).
 * ENRIQUECIMENTO_FILA=inline|pubsub
 */
@Injectable()
export class EnriquecimentoFilaService {
  private readonly logger = new Logger(EnriquecimentoFilaService.name);
  private processarMensagem?: (
    mensagem: MensagemEnriquecimento,
  ) => Promise<void>;

  constructor(private readonly configService: ConfigService) {}

  registrarProcessador(
    handler: (mensagem: MensagemEnriquecimento) => Promise<void>,
  ): void {
    this.processarMensagem = handler;
  }

  async publicar(mensagem: MensagemEnriquecimento): Promise<void> {
    const modo = (
      this.configService.get<string>('ENRIQUECIMENTO_FILA') ?? 'inline'
    ).toLowerCase();

    if (modo === 'pubsub') {
      await this.publicarPubSub(mensagem);
      return;
    }

    if (!this.processarMensagem) {
      this.logger.warn(
        'Processador de fila não registrado; mensagem ignorada em modo inline.',
      );
      return;
    }

    await this.processarMensagem(mensagem);
  }

  private async publicarPubSub(mensagem: MensagemEnriquecimento): Promise<void> {
    const topicName =
      this.configService.get<string>('ENRIQUECIMENTO_PUBSUB_TOPIC') ??
      'enriquecimento.solicitado';

    try {
      // Dynamic import: optional dependency
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { PubSub } = require('@google-cloud/pubsub') as {
        PubSub: new () => {
          topic: (name: string) => {
            publishMessage: (opts: {
              data: Buffer;
            }) => Promise<string>;
          };
        };
      };
      const pubsub = new PubSub();
      const data = Buffer.from(JSON.stringify(mensagem));
      const messageId = await pubsub.topic(topicName).publishMessage({ data });
      this.logger.log(
        `Mensagem Pub/Sub publicada topic=${topicName} id=${messageId}`,
      );
    } catch (erro) {
      this.logger.error(
        `Falha ao publicar no Pub/Sub (${topicName}): ${
          erro instanceof Error ? erro.message : erro
        }. Tentando fallback inline.`,
        erro instanceof Error ? erro.stack : undefined,
      );
      if (this.processarMensagem) {
        await this.processarMensagem(mensagem);
      }
    }
  }
}
