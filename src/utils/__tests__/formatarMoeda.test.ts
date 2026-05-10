import { formatarMoeda } from '../formatarMoeda';

describe('formatarMoeda', () => {
  it('formata em BRL com duas casas', () => {
    expect(formatarMoeda(1234.56).replace(/ /g, ' ')).toBe('R$ 1.234,56');
  });

  it('arredonda para duas casas', () => {
    expect(formatarMoeda(1.005).replace(/ /g, ' ')).toMatch(/^R\$ 1,01$/);
  });

  it('zero formata como R$ 0,00', () => {
    expect(formatarMoeda(0).replace(/ /g, ' ')).toBe('R$ 0,00');
  });

  it('negativos sao formatados', () => {
    expect(formatarMoeda(-50).replace(/ /g, ' ')).toMatch(/-R\$ 50,00|R\$ -50,00/);
  });

  it('NaN/Infinity fallback para R$ 0,00', () => {
    expect(formatarMoeda(NaN).replace(/ /g, ' ')).toBe('R$ 0,00');
    expect(formatarMoeda(Infinity).replace(/ /g, ' ')).toBe('R$ 0,00');
  });
});
