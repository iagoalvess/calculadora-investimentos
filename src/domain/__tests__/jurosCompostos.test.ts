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

  it('rejeita meses negativos com mensagem clara', () => {
    expect(() => calcularJurosCompostos(1000, 0.01, -1)).toThrow(/inteiro/);
  });

  it('principal positivo + taxa positiva + meses positivos cresce estritamente', () => {
    const r1 = calcularJurosCompostos(1000, 0.01, 1);
    expect(r1).toBeCloseTo(1010, 6);
    const r2 = calcularJurosCompostos(1000, 0.01, 2);
    expect(r2).toBeCloseTo(1020.1, 6);
  });

  it('valor exato para 1 mes', () => {
    expect(calcularJurosCompostos(100, 0.05, 1)).toBeCloseTo(105, 6);
  });

  it('valor exato para taxa de 100% em 2 meses', () => {
    expect(calcularJurosCompostos(100, 1, 2)).toBe(400);
  });

  it('principal exatamente zero retorna exatamente zero', () => {
    expect(calcularJurosCompostos(0, 0.5, 100)).toBe(0);
  });

  it('meses exatamente zero ignora a taxa', () => {
    expect(calcularJurosCompostos(1234.56, 99, 0)).toBe(1234.56);
  });

  it('mensagens de erro descrevem o problema', () => {
    expect(() => calcularJurosCompostos(-1, 0.01, 12)).toThrow(/principal/);
    expect(() => calcularJurosCompostos(100, -0.01, 12)).toThrow(/taxa/);
    expect(() => calcularJurosCompostos(100, 0.01, -1)).toThrow(/meses/);
  });

  it('formula: principal * (1+i)^n - regressao explicita', () => {
    // (1 + 0.02)^3 = 1.061208; 100 * 1.061208 = 106.1208
    expect(calcularJurosCompostos(100, 0.02, 3)).toBeCloseTo(106.1208, 6);
  });

  it('crescimento geometrico: dobrar a base mantem proporcao', () => {
    const a = calcularJurosCompostos(1000, 0.01, 12);
    const b = calcularJurosCompostos(2000, 0.01, 12);
    expect(b).toBeCloseTo(2 * a, 6);
  });
});
