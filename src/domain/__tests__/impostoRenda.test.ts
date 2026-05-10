import { aliquotaIR, calcularIR } from '../impostoRenda';

describe('aliquotaIR', () => {
  describe('faixa 1: ate 180 dias = 22,5%', () => {
    it.each([1, 90, 180])('dia %i', (dia) => {
      expect(aliquotaIR(dia)).toBe(0.225);
    });
  });

  describe('faixa 2: 181-360 dias = 20%', () => {
    it.each([181, 270, 360])('dia %i', (dia) => {
      expect(aliquotaIR(dia)).toBe(0.2);
    });
  });

  describe('faixa 3: 361-720 dias = 17,5%', () => {
    it.each([361, 540, 720])('dia %i', (dia) => {
      expect(aliquotaIR(dia)).toBe(0.175);
    });
  });

  describe('faixa 4: acima de 720 dias = 15%', () => {
    it.each([721, 1000, 3650])('dia %i', (dia) => {
      expect(aliquotaIR(dia)).toBe(0.15);
    });
  });

  it('rejeita dias negativos', () => {
    expect(() => aliquotaIR(-1)).toThrow();
  });

  it('rejeita dias nao inteiros', () => {
    expect(() => aliquotaIR(180.5)).toThrow();
  });
});

describe('calcularIR', () => {
  it('rendimento 0 retorna 0 em qualquer faixa', () => {
    expect(calcularIR(0, 90)).toBe(0);
    expect(calcularIR(0, 800)).toBe(0);
  });

  it('rendimento negativo retorna 0', () => {
    expect(calcularIR(-100, 90)).toBe(0);
  });

  it('aplica 22,5% sobre rendimento de 1000 em 100 dias', () => {
    expect(calcularIR(1000, 100)).toBeCloseTo(225, 6);
  });

  it('aplica 15% sobre rendimento de 1000 em 800 dias', () => {
    expect(calcularIR(1000, 800)).toBeCloseTo(150, 6);
  });

  it('off-by-one em 180 vs 181', () => {
    expect(calcularIR(1000, 180)).toBeCloseTo(225, 6);
    expect(calcularIR(1000, 181)).toBeCloseTo(200, 6);
  });

  it('off-by-one em 360 vs 361', () => {
    expect(calcularIR(1000, 360)).toBeCloseTo(200, 6);
    expect(calcularIR(1000, 361)).toBeCloseTo(175, 6);
  });

  it('off-by-one em 720 vs 721', () => {
    expect(calcularIR(1000, 720)).toBeCloseTo(175, 6);
    expect(calcularIR(1000, 721)).toBeCloseTo(150, 6);
  });
});
