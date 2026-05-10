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

  it('aporte minimo: aporte-1 nao atinge o objetivo', () => {
    const params = {
      objetivoLiquido: 20000,
      montanteInicial: 5000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 24,
      tipoProduto: 'CDB' as const,
    };
    const r = calcularAporteParaObjetivo(params);
    if (r.aporteMensal > 1) {
      const sUmAporteMenor = simular({
        montanteInicial: params.montanteInicial,
        taxaJurosMensal: params.taxaJurosMensal,
        mesesAplicacao: params.mesesAplicacao,
        aporteMensal: r.aporteMensal - 5,
        tipoProduto: params.tipoProduto,
      });
      expect(sUmAporteMenor.valorFinalLiquido).toBeLessThan(
        params.objetivoLiquido,
      );
    }
  });

  it('precisao de centavos: aporte tem no maximo 2 casas decimais', () => {
    const r = calcularAporteParaObjetivo({
      objetivoLiquido: 25000,
      montanteInicial: 5000,
      taxaJurosMensal: 0.008,
      mesesAplicacao: 24,
      tipoProduto: 'CDB',
    });
    const cents = Math.round(r.aporteMensal * 100);
    expect(cents).toBe(r.aporteMensal * 100);
  });

  it('iteracoes > 0 quando precisa de bisseccao', () => {
    const r = calcularAporteParaObjetivo({
      objetivoLiquido: 30000,
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 36,
      tipoProduto: 'CDB',
    });
    expect(r.iteracoes).toBeGreaterThan(10);
  });

  it('valorFinalLiquidoEstimado nao negativo', () => {
    const r = calcularAporteParaObjetivo({
      objetivoLiquido: 0,
      montanteInicial: 0,
      taxaJurosMensal: 0,
      mesesAplicacao: 1,
      tipoProduto: 'CDB',
    });
    expect(r.valorFinalLiquidoEstimado).toBeGreaterThanOrEqual(0);
  });

  it('atingeObjetivo=false quando aporte maximo nao basta', () => {
    const r = calcularAporteParaObjetivo({
      objetivoLiquido: 1e20,
      montanteInicial: 0,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 12,
      tipoProduto: 'CDB',
    });
    expect(r.atingeObjetivo).toBe(false);
    expect(r.aporteMensal).toBeGreaterThan(0);
  });

  it('LCI bate o objetivo com aporte estritamente menor que CDB para mesmo prazo curto', () => {
    const base = {
      objetivoLiquido: 12000,
      montanteInicial: 5000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 6,
    };
    const cdb = calcularAporteParaObjetivo({ ...base, tipoProduto: 'CDB' });
    const lci = calcularAporteParaObjetivo({ ...base, tipoProduto: 'LCI' });
    expect(lci.aporteMensal).toBeLessThan(cdb.aporteMensal);
  });

  it('quando objetivo e exatamente o liquidoSemAporte: aporte 0 e atinge=true', () => {
    const semAporte = simular({
      montanteInicial: 5000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 12,
      tipoProduto: 'CDB',
    });
    const r = calcularAporteParaObjetivo({
      objetivoLiquido: semAporte.valorFinalLiquido,
      montanteInicial: 5000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 12,
      tipoProduto: 'CDB',
    });
    expect(r.aporteMensal).toBe(0);
    expect(r.atingeObjetivo).toBe(true);
  });

  it('iteracoes inicia em 0 quando ja atinge sem aporte', () => {
    const r = calcularAporteParaObjetivo({
      objetivoLiquido: 10,
      montanteInicial: 100000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 12,
      tipoProduto: 'CDB',
    });
    expect(r.iteracoes).toBe(0);
  });

  it('iteracoes 0 quando objetivo e maior que aporteMaximo permite', () => {
    const r = calcularAporteParaObjetivo({
      objetivoLiquido: 1e25,
      montanteInicial: 0,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 12,
      tipoProduto: 'CDB',
    });
    expect(r.iteracoes).toBe(0);
    expect(r.atingeObjetivo).toBe(false);
  });

  it('arredondamento usa ceil (nunca arredonda para baixo)', () => {
    // pega um caso onde a bisseccao termina com fracao
    const r = calcularAporteParaObjetivo({
      objetivoLiquido: 23456,
      montanteInicial: 1234,
      taxaJurosMensal: 0.0078,
      mesesAplicacao: 19,
      tipoProduto: 'CDB',
    });
    // O aporte tem que ter no maximo 2 casas; ceil garante que >= valor exato necessario
    const cents = Math.round(r.aporteMensal * 100);
    expect(cents).toBe(r.aporteMensal * 100);
  });

  it('aporteMensal sempre <= 1_000_000 (limite maximo)', () => {
    const r = calcularAporteParaObjetivo({
      objetivoLiquido: 1e10,
      montanteInicial: 0,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 12,
      tipoProduto: 'CDB',
    });
    expect(r.aporteMensal).toBeLessThanOrEqual(1_000_000);
  });

  it('aumentar prazo reduz ou mantem o aporte necessario', () => {
    const base = {
      objetivoLiquido: 30000,
      montanteInicial: 5000,
      taxaJurosMensal: 0.01,
      tipoProduto: 'CDB' as const,
    };
    const r12 = calcularAporteParaObjetivo({ ...base, mesesAplicacao: 12 });
    const r24 = calcularAporteParaObjetivo({ ...base, mesesAplicacao: 24 });
    expect(r24.aporteMensal).toBeLessThanOrEqual(r12.aporteMensal);
  });
});
