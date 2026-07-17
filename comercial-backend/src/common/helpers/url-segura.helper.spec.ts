import { BadRequestException } from '@nestjs/common';
import { validarUrlSegura } from './url-segura.helper';

describe('validarUrlSegura', () => {
  it('rejeita localhost', async () => {
    await expect(validarUrlSegura('http://localhost/site')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('aceita URL pública válida', async () => {
    const url = await validarUrlSegura('https://example.com');
    expect(url.hostname).toBe('example.com');
  });
});
