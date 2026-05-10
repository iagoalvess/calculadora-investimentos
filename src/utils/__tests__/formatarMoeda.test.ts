import { formatarMoeda } from '../formatarMoeda';

const norm = (s: string) => s.replace(/[\u00A0\u202F\s]+/g, ' ');

describe('formatarMoeda', () => {
  it('formata em BRL com duas casas', () => {
    expect(norm(formatarMoeda(1234.56))).toBe('R$ 1.234,56');
  });

  it('arredonda para duas casas', () => {
    expect(norm(formatarMoeda(1.005))).toMatch(/^R\$ 1,01$/);
  });

  it('zero formata como R$ 0,00', () => {
    expect(norm(formatarMoeda(0))).toBe('R$ 0,00');
  });

  it('negativos sao formatados', () => {
    expect(norm(formatarMoeda(-50))).toMatch(/-R\$ 50,00|R\$ -50,00/);
  });

  it('NaN/Infinity fallback para R$ 0,00', () => {
    expect(norm(formatarMoeda(NaN))).toBe('R$ 0,00');
    expect(norm(formatarMoeda(Infinity))).toBe('R$ 0,00');
  });
});
