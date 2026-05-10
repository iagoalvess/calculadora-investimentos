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

  it('cada produto expoe seu tipo correto', () => {
    expect(obterRegras('CDB').tipo).toBe('CDB');
    expect(obterRegras('LCI').tipo).toBe('LCI');
    expect(obterRegras('LCA').tipo).toBe('LCA');
    expect(obterRegras('POUPANCA').tipo).toBe('POUPANCA');
    expect(obterRegras('TESOURO_SELIC').tipo).toBe('TESOURO_SELIC');
  });

  it('CDB/LCI/LCA: taxaMensalEfetiva passa-thru a taxaJurosMensal', () => {
    const ctx = { taxaJurosMensal: 0.0123 };
    expect(obterRegras('CDB').taxaMensalEfetiva(ctx)).toBe(0.0123);
    expect(obterRegras('LCI').taxaMensalEfetiva(ctx)).toBe(0.0123);
    expect(obterRegras('LCA').taxaMensalEfetiva(ctx)).toBe(0.0123);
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

  it('Tesouro Selic com 50% da Selic rende metade da taxa Selic mensal', () => {
    const selicAnual = 0.12;
    const r = obterRegras('TESOURO_SELIC').taxaMensalEfetiva({
      taxaJurosMensal: 0,
      selicAnual,
      percentualSelic: 0.5,
    });
    const selicMensal = Math.pow(1 + selicAnual, 1 / 12) - 1;
    expect(r).toBeCloseTo(0.5 * selicMensal, 8);
  });

  it('Tesouro Selic rejeita percentualSelic negativo', () => {
    expect(() =>
      obterRegras('TESOURO_SELIC').taxaMensalEfetiva({
        taxaJurosMensal: 0,
        selicAnual: 0.1,
        percentualSelic: -0.1,
      }),
    ).toThrow();
  });

  it('Tesouro Selic rejeita selicAnual negativa', () => {
    expect(() =>
      obterRegras('TESOURO_SELIC').taxaMensalEfetiva({
        taxaJurosMensal: 0,
        selicAnual: -0.05,
        percentualSelic: 1,
      }),
    ).toThrow();
  });

  it('Tesouro Selic com selicAnual=0 retorna taxa zero', () => {
    expect(
      obterRegras('TESOURO_SELIC').taxaMensalEfetiva({
        taxaJurosMensal: 0,
        selicAnual: 0,
        percentualSelic: 1,
      }),
    ).toBe(0);
  });

  it('Tesouro Selic 100% supera 50% para mesma Selic', () => {
    const r1 = obterRegras('TESOURO_SELIC').taxaMensalEfetiva({
      taxaJurosMensal: 0,
      selicAnual: 0.1,
      percentualSelic: 1,
    });
    const r05 = obterRegras('TESOURO_SELIC').taxaMensalEfetiva({
      taxaJurosMensal: 0,
      selicAnual: 0.1,
      percentualSelic: 0.5,
    });
    expect(r1).toBeGreaterThan(r05);
  });

  it('Poupanca exatamente em 8.5% a.a. -> usa regra de 70% da Selic mensal', () => {
    const r = obterRegras('POUPANCA').taxaMensalEfetiva({
      taxaJurosMensal: 0,
      selicAnual: 0.085,
      tr: 0,
    });
    const selicMensal = Math.pow(1.085, 1 / 12) - 1;
    expect(r).toBeCloseTo(0.7 * selicMensal, 8);
  });

  it('Poupanca: TR positiva soma ao rendimento', () => {
    const semTR = obterRegras('POUPANCA').taxaMensalEfetiva({
      taxaJurosMensal: 0,
      selicAnual: 0.13,
      tr: 0,
    });
    const comTR = obterRegras('POUPANCA').taxaMensalEfetiva({
      taxaJurosMensal: 0,
      selicAnual: 0.13,
      tr: 0.001,
    });
    expect(comTR - semTR).toBeCloseTo(0.001, 8);
  });

  it('Poupanca rejeita selicAnual negativa', () => {
    expect(() =>
      obterRegras('POUPANCA').taxaMensalEfetiva({
        taxaJurosMensal: 0,
        selicAnual: -0.05,
      }),
    ).toThrow();
  });

  it('CDB: aplicaIR e aplicaIOF sao true; LCI/LCA: ambos false; Poupanca: ambos false; Tesouro Selic: aplicaIR=true, aplicaIOF=true', () => {
    expect(obterRegras('CDB').aplicaIR).toBe(true);
    expect(obterRegras('CDB').aplicaIOF).toBe(true);
    expect(obterRegras('LCI').aplicaIR).toBe(false);
    expect(obterRegras('LCI').aplicaIOF).toBe(false);
    expect(obterRegras('LCA').aplicaIR).toBe(false);
    expect(obterRegras('LCA').aplicaIOF).toBe(false);
    expect(obterRegras('POUPANCA').aplicaIR).toBe(false);
    expect(obterRegras('POUPANCA').aplicaIOF).toBe(false);
    expect(obterRegras('TESOURO_SELIC').aplicaIR).toBe(true);
    expect(obterRegras('TESOURO_SELIC').aplicaIOF).toBe(true);
  });
});
