import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { TipoEmpresa } from '../../../../common/enums/tipo-empresa.enum';
import { ClassificacaoIaService } from './classificacao-ia.service';

describe('ClassificacaoIaService', () => {
  let service: ClassificacaoIaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClassificacaoIaService,
        {
          provide: ConfigService,
          useValue: { get: () => undefined },
        },
      ],
    }).compile();

    service = module.get(ClassificacaoIaService);
  });

  it('classifica empresa de tecnologia com heurística', async () => {
    const resultado = await service.classificar({
      nome: 'TechSoft SaaS',
      ramoTenant: 'Tecnologia',
      dadosConsolidados: {
        site: { titulo: 'Software B2B', descricao: 'Plataforma SaaS' },
      },
    });

    expect(resultado.categoria).toBe('tecnologia');
    expect(resultado.tipoEmpresa).toBe(TipoEmpresa.B2B);
    expect(resultado.scoreFit).toBeGreaterThanOrEqual(40);
    expect(resultado.justificativaFit).toBeTruthy();
  });
});
