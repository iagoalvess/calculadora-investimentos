import { obterRegras, TIPOS_PRODUTO } from '../../produtos';
import { simular } from '../../simulacao';
import type { TipoProduto } from '../../produtos/types';

describe('registry de produtos', () => {
  it('lista os 5 tipos suportados', () => {
    expect(TIPOS_PRODUTO).toEqual([
      'CDB',
      'LCI',
      'LCA',
      'POUPANCA',
      'TESOURO_SELIC',
    ]);
  });

  it('rejeita tipo desconhecido com erro claro', () => {
    expect(() => obterRegras('DESCONHECIDO' as TipoProduto)).toThrow(
      /tipo de produto desconhecido/i,
    );
  });
});

describe('CDB (regressao)', () => {
  it('comportamento identico ao da Iteracao 5 quando tipoProduto=CDB explicito', () => {
    const r = simular({
      montanteInicial: 5000,
      aporteMensal: 500,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 24,
      tipoProduto: 'CDB',
    });
    expect(r.valorFinalBruto).toBeCloseTo(19835.41, 1);
    expect(r.impostoRenda).toBeCloseTo(r.ganhoJuros * 0.175, 6);
  });
});

describe('LCI / LCA', () => {
  it.each(['LCI', 'LCA'] as TipoProduto[])(
    '%s isenta de IR mesmo em prazo curto',
    (tipo) => {
      const r = simular({
        montanteInicial: 1000,
        taxaJurosMensal: 0.01,
        mesesAplicacao: 1,
        tipoProduto: tipo,
      });
      expect(r.impostoRenda).toBe(0);
      expect(r.valorFinalLiquido).toBe(r.valorFinalBruto);
    },
  );
});

describe('Poupanca', () => {
  it('Selic > 8,5% a.a. -> rendimento mensal = 0,5% + TR', () => {
    const r = obterRegras('POUPANCA').taxaMensalEfetiva({
      taxaJurosMensal: 0,
      selicAnual: 0.13,
      tr: 0.0005,
    });
    expect(r).toBeCloseTo(0.005 + 0.0005, 6);
  });

  it('Selic <= 8,5% a.a. -> rendimento mensal = 70% * selic_a.m. + TR', () => {
    const selicAnual = 0.06;
    const r = obterRegras('POUPANCA').taxaMensalEfetiva({
      taxaJurosMensal: 0,
      selicAnual,
      tr: 0,
    });
    const selicMensal = Math.pow(1 + selicAnual, 1 / 12) - 1;
    expect(r).toBeCloseTo(0.7 * selicMensal, 8);
  });

  it('isenta de IR sempre', () => {
    const r = simular({
      montanteInicial: 1000,
      taxaJurosMensal: 0,
      mesesAplicacao: 12,
      tipoProduto: 'POUPANCA',
      selicAnual: 0.13,
    });
    expect(r.impostoRenda).toBe(0);
  });
});

describe('Tesouro Selic', () => {
  it('taxa efetiva = percentualSelic * selicMensal', () => {
    const r = obterRegras('TESOURO_SELIC').taxaMensalEfetiva({
      taxaJurosMensal: 0,
      selicAnual: 0.105,
      percentualSelic: 1,
    });
    const selicMensal = Math.pow(1.105, 1 / 12) - 1;
    expect(r).toBeCloseTo(selicMensal, 8);
  });

  it('IR aplicado normalmente', () => {
    const r = simular({
      montanteInicial: 10000,
      taxaJurosMensal: 0,
      mesesAplicacao: 24,
      tipoProduto: 'TESOURO_SELIC',
      selicAnual: 0.105,
      percentualSelic: 1,
    });
    expect(r.impostoRenda).toBeGreaterThan(0);
    expect(r.impostoRenda).toBeCloseTo(r.ganhoJuros * 0.175, 6);
  });
});

describe('comparacao parametrizada entre produtos', () => {
  // cenario base: 1000, 12 meses, 1% a.m. (onde aplicavel)
  // selic 1% a.m. ≈ 12,68% a.a. -> entra na regra fixa de 0,5% para poupanca
  const cenario = {
    montanteInicial: 1000,
    taxaJurosMensal: 0.01,
    mesesAplicacao: 12,
    selicAnual: 0.1268,
    percentualSelic: 1,
    tr: 0,
  };

  it.each(TIPOS_PRODUTO)('%s gera resultado finito e nao-negativo', (tipo) => {
    const r = simular({ ...cenario, tipoProduto: tipo });
    expect(Number.isFinite(r.valorFinalBruto)).toBe(true);
    expect(r.valorFinalBruto).toBeGreaterThanOrEqual(cenario.montanteInicial);
  });

  it('LCI vence CDB em prazo curto (mesma taxa)', () => {
    const cdbCurto = simular({ ...cenario, tipoProduto: 'CDB' });
    const lciCurto = simular({ ...cenario, tipoProduto: 'LCI' });
    expect(lciCurto.valorFinalLiquido).toBeGreaterThan(cdbCurto.valorFinalLiquido);
  });
});
