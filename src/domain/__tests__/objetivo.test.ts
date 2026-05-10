import { calcularAporteParaObjetivo } from '../objetivo';
import { simular } from '../simulacao';

describe('calcularAporteParaObjetivo', () => {
  it('round-trip: aporte sugerido atinge ou supera o objetivo', () => {
    const r = calcularAporteParaObjetivo({
      objetivoLiquido: 30000,
      montanteInicial: 5000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 36,
      tipoProduto: 'CDB',
    });
    expect(r.atingeObjetivo).toBe(true);

    const s = simular({
      montanteInicial: 5000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 36,
      aporteMensal: r.aporteMensal,
      tipoProduto: 'CDB',
    });
    expect(s.valorFinalLiquido).toBeGreaterThanOrEqual(30000 - 0.01);
  });

  it('objetivo ja atingido pelo principal puro -> aporte 0', () => {
    const r = calcularAporteParaObjetivo({
      objetivoLiquido: 100,
      montanteInicial: 10000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 12,
      tipoProduto: 'CDB',
    });
    expect(r.aporteMensal).toBe(0);
    expect(r.atingeObjetivo).toBe(true);
  });

  it('objetivo absurdamente alto -> nao atinge', () => {
    const r = calcularAporteParaObjetivo({
      objetivoLiquido: 1e15,
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 12,
      tipoProduto: 'CDB',
    });
    expect(r.atingeObjetivo).toBe(false);
  });

  it('aporte nunca negativo', () => {
    const r = calcularAporteParaObjetivo({
      objetivoLiquido: 0,
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 12,
      tipoProduto: 'CDB',
    });
    expect(r.aporteMensal).toBeGreaterThanOrEqual(0);
  });

  it('monotonicidade: dobrar o objetivo nao reduz o aporte necessario', () => {
    const base = {
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 24,
      tipoProduto: 'CDB' as const,
    };
    const r1 = calcularAporteParaObjetivo({ ...base, objetivoLiquido: 20000 });
    const r2 = calcularAporteParaObjetivo({ ...base, objetivoLiquido: 40000 });
    expect(r2.aporteMensal).toBeGreaterThanOrEqual(r1.aporteMensal);
  });

  it('LCI exige aporte menor que CDB para mesmo objetivo em prazo curto', () => {
    const base = {
      objetivoLiquido: 12000,
      montanteInicial: 5000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 6,
    };
    const cdb = calcularAporteParaObjetivo({ ...base, tipoProduto: 'CDB' });
    const lci = calcularAporteParaObjetivo({ ...base, tipoProduto: 'LCI' });
    expect(lci.aporteMensal).toBeLessThanOrEqual(cdb.aporteMensal);
  });

  it('convergencia em <= 80 iteracoes', () => {
    const r = calcularAporteParaObjetivo({
      objetivoLiquido: 50000,
      montanteInicial: 1000,
      taxaJurosMensal: 0.012,
      mesesAplicacao: 60,
      tipoProduto: 'CDB',
    });
    expect(r.iteracoes).toBeLessThanOrEqual(80);
  });

  it('precisao: o resultado satisfaz o objetivo dentro de R$ 0,01', () => {
    const r = calcularAporteParaObjetivo({
      objetivoLiquido: 25000,
      montanteInicial: 5000,
      taxaJurosMensal: 0.008,
      mesesAplicacao: 24,
      tipoProduto: 'CDB',
    });
    expect(r.valorFinalLiquidoEstimado).toBeGreaterThanOrEqual(25000 - 0.01);
  });

  it('rejeita objetivo negativo', () => {
    expect(() =>
      calcularAporteParaObjetivo({
        objetivoLiquido: -1,
        montanteInicial: 1000,
        taxaJurosMensal: 0.01,
        mesesAplicacao: 12,
      }),
    ).toThrow();
  });
});
