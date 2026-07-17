import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto';

const ALGORITMO = 'aes-256-gcm';

function derivarChave(segredo: string): Buffer {
  return scryptSync(segredo, 'pescou-meta-token', 32);
}

export function criptografarToken(valor: string, segredo: string): string {
  const chave = derivarChave(segredo);
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITMO, chave, iv);
  const criptografado = Buffer.concat([
    cipher.update(valor, 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, criptografado]).toString('base64');
}

export function descriptografarToken(
  valorCriptografado: string,
  segredo: string,
): string {
  const buffer = Buffer.from(valorCriptografado, 'base64');
  const iv = buffer.subarray(0, 12);
  const tag = buffer.subarray(12, 28);
  const dados = buffer.subarray(28);
  const chave = derivarChave(segredo);
  const decipher = createDecipheriv(ALGORITMO, chave, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(dados), decipher.final()]).toString(
    'utf8',
  );
}
