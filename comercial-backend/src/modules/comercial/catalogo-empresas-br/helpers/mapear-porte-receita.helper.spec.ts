import { PorteEmpresa } from '../../../../common/enums/porte-empresa.enum';
import { mapearPorteReceita } from './mapear-porte-receita.helper';

describe('mapearPorteReceita', () => {
  it('mapeia códigos conhecidos', () => {
    expect(mapearPorteReceita('01')).toBe(PorteEmpresa.MICRO);
    expect(mapearPorteReceita('03')).toBe(PorteEmpresa.PEQUENA);
    expect(mapearPorteReceita('05')).toBe(PorteEmpresa.GRANDE);
  });

  it('retorna null para desconhecido', () => {
    expect(mapearPorteReceita(null)).toBeNull();
    expect(mapearPorteReceita('99')).toBeNull();
  });
});
