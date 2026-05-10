import { calcularJurosCompostos } from '../jurosCompostos';

describe('calcularJurosCompostos', () => {
  it('R$ 1000 a 1% por 12 meses ≈ R$ 1126,83', () => {
    expect(calcularJurosCompostos(1000, 0.01, 12)).toBeCloseTo(1126.83, 2);
  });

  it('principal 0 retorna 0', () => {
    expect(calcularJurosCompostos(0, 0.05, 24)).toBe(0);
  });

  it('meses 0 retorna o principal', () => {
    expect(calcularJurosCompostos(5000, 0.01, 0)).toBe(5000);
  });

  it('taxa 0 retorna o principal independente dos meses', () => {
    expect(calcularJurosCompostos(2000, 0, 60)).toBe(2000);
  });

  it('valores grandes mantem precisao razoavel', () => {
    const resultado = calcularJurosCompostos(1_000_000, 0.005, 360);
    expect(resultado).toBeGreaterThan(6_000_000);
    expect(resultado).toBeLessThan(7_000_000);
    expect(Number.isFinite(resultado)).toBe(true);
  });

  it('rejeita principal negativo', () => {
    expect(() => calcularJurosCompostos(-100, 0.01, 12)).toThrow();
  });

  it('rejeita meses nao inteiros', () => {
    expect(() => calcularJurosCompostos(1000, 0.01, 1.5)).toThrow();
  });

  it('rejeita taxa negativa', () => {
    expect(() => calcularJurosCompostos(1000, -0.01, 12)).toThrow();
  });
});
