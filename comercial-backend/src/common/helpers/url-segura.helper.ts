import { BadRequestException } from '@nestjs/common';
import { lookup } from 'dns/promises';

const IPS_PRIVADOS = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^0\./,
  /^169\.254\./,
  /^::1$/,
  /^fc00:/,
  /^fe80:/,
];

export async function validarUrlSegura(urlStr: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(urlStr);
  } catch {
    throw new BadRequestException('URL inválida.');
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new BadRequestException('Apenas URLs HTTP/HTTPS são permitidas.');
  }

  const hostname = url.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    throw new BadRequestException('URL não permitida.');
  }

  const enderecos = await lookup(hostname, { all: true });
  for (const addr of enderecos) {
    if (IPS_PRIVADOS.some((re) => re.test(addr.address))) {
      throw new BadRequestException('URL aponta para endereço privado.');
    }
  }

  return url;
}
