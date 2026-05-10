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

  it('valores exatos no primeiro mes: principal 1000, taxa 1%, aporte 100', () => {
    const r = calcularComAportes(1000, 0.01, 3, 100);
    expect(r.evolucao[0]!.saldoAcumulado).toBeCloseTo(1110, 6);
    expect(r.evolucao[0]!.jurosAcumulados).toBeCloseTo(10, 6);
    expect(r.evolucao[1]!.saldoAcumulado).toBeCloseTo(1221.1, 6);
    expect(r.evolucao[1]!.jurosAcumulados).toBeCloseTo(21.1, 6);
  });

  it('aporte aplicado depois dos juros do mes', () => {
    // se aporte fosse aplicado antes, mes 1 = (principal + aporte) * (1+i)
    // como e depois: principal*(1+i) + aporte
    const r = calcularComAportes(1000, 0.05, 1, 100);
    // depois de 1 mes: 1000 * 1.05 + 100 = 1150
    expect(r.evolucao[0]!.saldoAcumulado).toBe(1150);
  });

  it('totalAportado exato', () => {
    const r = calcularComAportes(0, 0.01, 12, 250);
    expect(r.totalAportado).toBe(3000);
  });

  it('mes comeca em 1 (nao em 0)', () => {
    const r = calcularComAportes(1000, 0.01, 5, 0);
    expect(r.evolucao[0]!.mes).toBe(1);
    expect(r.evolucao[4]!.mes).toBe(5);
  });

  it('mes incrementa em 1 a cada passo', () => {
    const r = calcularComAportes(1000, 0.01, 10, 0);
    for (let i = 0; i < r.evolucao.length; i++) {
      expect(r.evolucao[i]!.mes).toBe(i + 1);
    }
  });

  it('sem juros e sem aporte: saldo permanece igual ao principal em todo mes', () => {
    const r = calcularComAportes(500, 0, 5, 0);
    for (const ponto of r.evolucao) {
      expect(ponto.saldoAcumulado).toBe(500);
      expect(ponto.jurosAcumulados).toBe(0);
    }
  });

  it('rejeita principal negativo, aporte negativo e meses fracionarios', () => {
    expect(() => calcularComAportes(-1, 0.01, 12, 0)).toThrow();
    expect(() => calcularComAportes(100, -0.01, 12, 0)).toThrow();
    expect(() => calcularComAportes(100, 0.01, 12.5, 0)).toThrow();
  });
});
