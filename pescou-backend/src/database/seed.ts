import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as bcrypt from 'bcrypt';
import { AppModule } from '../app.module';
import { PapelUsuario } from '../common/enums/papel-usuario.enum';
import { TenantRepository } from '../modules/tenants/tenant.repository';
import { UsuarioRepository } from '../modules/usuarios/usuario.repository';

async function executarSeed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const logger = new Logger('Seed');
  const usuarioRepository = app.get(UsuarioRepository);
  const tenantRepository = app.get(TenantRepository);

  const emailAdmin = process.env.SEED_ADMIN_EMAIL ?? 'admin@pescou.local';
  const senhaAdmin = process.env.SEED_ADMIN_SENHA ?? 'Admin@123456';
  const nomeAdmin = process.env.SEED_ADMIN_NOME ?? 'Admin Plataforma';

  const existenteAdmin = await usuarioRepository.findOne({
    where: { email: emailAdmin },
  });

  if (!existenteAdmin) {
    const senhaHash = await bcrypt.hash(senhaAdmin, 12);
    await usuarioRepository.save(
      usuarioRepository.create({
        email: emailAdmin,
        senhaHash,
        nome: nomeAdmin,
        papel: PapelUsuario.ADMIN_PLATAFORMA,
        tenantId: null,
        ativo: true,
      }),
    );
    logger.log(`Admin da plataforma criado: ${emailAdmin}`);
  } else {
    logger.log(`Usuário seed já existe: ${emailAdmin}`);
  }

  const emailGestor = process.env.SEED_GESTOR_EMAIL ?? 'gestor@demo.pescou';
  const senhaGestor = process.env.SEED_GESTOR_SENHA ?? 'Gestor@123456';
  const nomeGestor = process.env.SEED_GESTOR_NOME ?? 'Gestor Comercial Demo';

  let tenantDemo = await tenantRepository.findOne({
    where: { nome: 'Demo Comercial' },
  });

  if (!tenantDemo) {
    tenantDemo = await tenantRepository.save(
      tenantRepository.create({
        nome: 'Demo Comercial',
        ramo: 'Tecnologia',
        modulosHabilitados: ['comercial'],
        ativo: true,
      }),
    );
    logger.log(`Tenant demo criado: ${tenantDemo.nome}`);
  } else {
    if (!tenantDemo.modulosHabilitados?.includes('comercial')) {
      tenantDemo.modulosHabilitados = ['comercial'];
      await tenantRepository.save(tenantDemo);
      logger.log(`Tenant demo atualizado com módulo comercial`);
    } else {
      logger.log(`Tenant demo já existe: ${tenantDemo.nome}`);
    }
  }

  const existenteGestor = await usuarioRepository.findOne({
    where: { email: emailGestor },
  });

  if (!existenteGestor) {
    const senhaHash = await bcrypt.hash(senhaGestor, 12);
    await usuarioRepository.save(
      usuarioRepository.create({
        email: emailGestor,
        senhaHash,
        nome: nomeGestor,
        papel: PapelUsuario.GESTOR_COMERCIAL,
        tenantId: tenantDemo.id,
        ativo: true,
      }),
    );
    logger.log(`Gestor comercial demo criado: ${emailGestor}`);
  } else {
    logger.log(`Gestor demo já existe: ${emailGestor}`);
  }

  await app.close();
}

void executarSeed();
