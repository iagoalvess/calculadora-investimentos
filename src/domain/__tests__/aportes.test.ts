import { calcularComAportes } from '../aportes';
import { calcularJurosCompostos } from '../jurosCompostos';

describe('calcularComAportes', () => {
  it('aporte 0 reproduz juros compostos puros', () => {
    const resultado = calcularComAportes(1000, 0.01, 12, 0);
    expect(resultado.valorFinal).toBeCloseTo(
      calcularJurosCompostos(1000, 0.01, 12),
      6,
    );
    expect(resultado.totalAportado).toBe(0);
  });

  it('principal 0 com aportes mensais cresce conforme PG', () => {
    const taxa = 0.01;
    const aporte = 100;
    const meses = 12;
    const resultado = calcularComAportes(0, taxa, meses, aporte);
    // valor futuro de uma serie de aportes ao final de cada periodo
    const esperado = aporte * (Math.pow(1 + taxa, meses) - 1) / taxa;
    expect(resultado.valorFinal).toBeCloseTo(esperado, 4);
  });

  it('evolucao tem tamanho igual a meses e ultimo ponto bate com valorFinal', () => {
    const resultado = calcularComAportes(5000, 0.008, 24, 200);
    expect(resultado.evolucao).toHaveLength(24);
    expect(resultado.evolucao[23]?.saldoAcumulado).toBeCloseTo(
      resultado.valorFinal,
      6,
    );
  });

  it('rejeita aporte negativo', () => {
    expect(() => calcularComAportes(1000, 0.01, 12, -50)).toThrow();
  });

  it('ganho de juros = valorFinal - principal - aporte*meses', () => {
    const principal = 5000;
    const aporte = 300;
    const meses = 36;
    const taxa = 0.01;
    const resultado = calcularComAportes(principal, taxa, meses, aporte);
    const ganho = resultado.valorFinal - principal - aporte * meses;
    const ultimo = resultado.evolucao[resultado.evolucao.length - 1];
    expect(ultimo).toBeDefined();
    expect(ultimo!.jurosAcumulados).toBeCloseTo(ganho, 6);
  });

  it('saldo cresce monotonicamente quando taxa e aporte sao nao negativos', () => {
    const resultado = calcularComAportes(1000, 0.005, 36, 100);
    for (let i = 1; i < resultado.evolucao.length; i++) {
      expect(resultado.evolucao[i]!.saldoAcumulado).toBeGreaterThanOrEqual(
        resultado.evolucao[i - 1]!.saldoAcumulado,
      );
    }
  });
});
