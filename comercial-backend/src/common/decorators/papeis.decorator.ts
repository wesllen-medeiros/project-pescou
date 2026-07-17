import { SetMetadata } from '@nestjs/common';
import { PapelUsuario } from '../enums/papel-usuario.enum';

export const PAPEIS_CHAVE = 'papeis';

export const Papeis = (...papeis: PapelUsuario[]) =>
  SetMetadata(PAPEIS_CHAVE, papeis);
