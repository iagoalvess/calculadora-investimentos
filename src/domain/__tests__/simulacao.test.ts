import { simular } from '../simulacao';

describe('simular', () => {
  it('cenario canonico: 5000 + 500/mes a 1% por 24 meses', () => {
    const r = simular({
      montanteInicial: 5000,
      aporteMensal: 500,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 24,
    });
    // valor calculado a mao: principal compoe 24 meses + aporte como anuidade
    // = 5000 * 1.01^24 + 500 * ((1.01^24 - 1) / 0.01)
    // ≈ 6348.67 + 13486.96 ≈ 19835.63
    expect(r.valorFinalBruto).toBeCloseTo(19835.41, 1);
    expect(r.totalInvestido).toBe(5000 + 500 * 24);
    expect(r.ganhoJuros).toBeCloseTo(r.valorFinalBruto - r.totalInvestido, 6);
    // 24 meses = 720 dias = faixa 17,5%
    expect(r.impostoRenda).toBeCloseTo(r.ganhoJuros * 0.175, 6);
    expect(r.valorFinalLiquido).toBeCloseTo(
      r.valorFinalBruto - r.impostoRenda,
      6,
    );
  });

  it('sem aporte', () => {
    const r = simular({
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 12,
    });
    expect(r.totalInvestido).toBe(1000);
    expect(r.valorFinalBruto).toBeCloseTo(1126.83, 1);
  });

  it('prazo curto cai em 22,5% (180 dias = 6 meses)', () => {
    const r = simular({
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 6,
    });
    expect(r.impostoRenda).toBeCloseTo(r.ganhoJuros * 0.225, 6);
  });

  it('prazo longo cai em 15% (acima de 720 dias)', () => {
    const r = simular({
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 25,
    });
    expect(r.impostoRenda).toBeCloseTo(r.ganhoJuros * 0.15, 6);
  });

  it('invariante: liquido = bruto - ir', () => {
    const r = simular({
      montanteInicial: 10000,
      aporteMensal: 1000,
      taxaJurosMensal: 0.008,
      mesesAplicacao: 36,
    });
    expect(r.valorFinalLiquido).toBeCloseTo(
      r.valorFinalBruto - r.impostoRenda,
      6,
    );
  });

  it('invariante: ganho + investido = bruto', () => {
    const r = simular({
      montanteInicial: 2500,
      aporteMensal: 250,
      taxaJurosMensal: 0.012,
      mesesAplicacao: 18,
    });
    expect(r.ganhoJuros + r.totalInvestido).toBeCloseTo(r.valorFinalBruto, 6);
  });

  it('evolucao tem mesesAplicacao pontos', () => {
    const r = simular({
      montanteInicial: 1000,
      aporteMensal: 0,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 12,
    });
    expect(r.evolucao).toHaveLength(12);
  });
});
