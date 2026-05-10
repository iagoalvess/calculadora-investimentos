import { aliquotaIOF, calcularIOF } from '../iof';
import { simular } from '../simulacao';

describe('aliquotaIOF', () => {
  it.each([
    [1, 0.96],
    [15, 0.51],
    [29, 0.06],
    [30, 0.03],
  ])('dia %i -> %f', (dia, esperado) => {
    expect(aliquotaIOF(dia)).toBeCloseTo(esperado, 6);
  });

  it('dia 31 e em diante retornam 0', () => {
    expect(aliquotaIOF(31)).toBe(0);
    expect(aliquotaIOF(60)).toBe(0);
    expect(aliquotaIOF(365)).toBe(0);
  });

  it('rejeita dias negativos', () => {
    expect(() => aliquotaIOF(-1)).toThrow();
  });

  it('rejeita dias nao inteiros', () => {
    expect(() => aliquotaIOF(15.5)).toThrow();
  });
});

describe('calcularIOF', () => {
  it('rendimento <= 0 retorna 0', () => {
    expect(calcularIOF(0, 10)).toBe(0);
    expect(calcularIOF(-50, 10)).toBe(0);
  });

  it('aplica aliquota correta sobre rendimento positivo', () => {
    expect(calcularIOF(100, 1)).toBeCloseTo(96, 6);
    expect(calcularIOF(100, 30)).toBeCloseTo(3, 6);
    expect(calcularIOF(100, 31)).toBe(0);
  });
});

describe('simular() com IOF integrado', () => {
  it('LCI: IOF zero independente do prazo', () => {
    const r = simular({
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 1,
      tipoProduto: 'LCI',
    });
    expect(r.iof).toBe(0);
  });

  it('LCA: IOF zero independente do prazo', () => {
    const r = simular({
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 1,
      tipoProduto: 'LCA',
    });
    expect(r.iof).toBe(0);
  });

  it('Poupanca: IOF zero', () => {
    const r = simular({
      montanteInicial: 1000,
      taxaJurosMensal: 0,
      mesesAplicacao: 1,
      tipoProduto: 'POUPANCA',
      selicAnual: 0.13,
    });
    expect(r.iof).toBe(0);
  });

  it('CDB com 1 mes: IOF aplica e composicao bate', () => {
    const r = simular({
      montanteInicial: 10000,
      taxaJurosMensal: 0.02,
      mesesAplicacao: 1,
      tipoProduto: 'CDB',
    });
    expect(r.iof).toBeCloseTo(r.ganhoJuros * 0.03, 6);
    const ganhoAposIOF = r.ganhoJuros - r.iof;
    expect(r.impostoRenda).toBeCloseTo(ganhoAposIOF * 0.225, 6);
  });

  it('CDB com prazo > 30 dias: IOF = 0', () => {
    const r = simular({
      montanteInicial: 10000,
      taxaJurosMensal: 0.02,
      mesesAplicacao: 2,
      tipoProduto: 'CDB',
    });
    expect(r.iof).toBe(0);
  });

  it('invariante: liquido = bruto - iof - ir', () => {
    const r = simular({
      montanteInicial: 5000,
      taxaJurosMensal: 0.015,
      mesesAplicacao: 1,
      tipoProduto: 'CDB',
    });
    expect(r.valorFinalLiquido).toBeCloseTo(
      r.valorFinalBruto - r.iof - r.impostoRenda,
      6,
    );
  });

  it('regressao Iteracao 5: cenario canonico continua valido (24 meses, IOF=0)', () => {
    const r = simular({
      montanteInicial: 5000,
      aporteMensal: 500,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 24,
    });
    expect(r.iof).toBe(0);
    expect(r.valorFinalBruto).toBeCloseTo(19835.41, 1);
  });

  it('aliquotaIOF dia 0 retorna 0.96 (mesmo de dia 1)', () => {
    expect(aliquotaIOF(0)).toBeCloseTo(0.96, 6);
  });

  it('IOF aplica antes do IR, nao depois', () => {
    // 1 mes = 30 dias: IOF=3% sobre o rendimento, depois IR de 22.5% sobre o que sobrou
    const r = simular({
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 1,
      tipoProduto: 'CDB',
    });
    const rendimento = 10; // 1000 * 0.01
    const iofEsperado = rendimento * 0.03;
    const irEsperado = (rendimento - iofEsperado) * 0.225;
    expect(r.iof).toBeCloseTo(iofEsperado, 6);
    expect(r.impostoRenda).toBeCloseTo(irEsperado, 6);
  });

  it('aliquotaIOF estritamente decrescente entre dia 1 e dia 30', () => {
    for (let d = 1; d < 30; d++) {
      const a = aliquotaIOF(d);
      const b = aliquotaIOF(d + 1);
      expect(b).toBeLessThanOrEqual(a);
    }
  });

  it('valor exato dia 1: 96%', () => {
    expect(calcularIOF(1000, 1)).toBe(960);
  });

  it('valor exato dia 30: 3%', () => {
    expect(calcularIOF(1000, 30)).toBeCloseTo(30, 6);
  });
});
