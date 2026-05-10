import fc from 'fast-check';
import { simular } from '../../simulacao';
import type { TipoProduto } from '../../produtos';

const entradaArb = fc.record({
  montanteInicial: fc.double({ min: 0, max: 100_000, noNaN: true }),
  aporteMensal: fc.double({ min: 0, max: 5_000, noNaN: true }),
  taxaJurosMensal: fc.double({ min: 0, max: 0.05, noNaN: true }),
  mesesAplicacao: fc.integer({ min: 1, max: 240 }),
});

describe('Propriedade: simular()', () => {
  it('valorFinalBruto ≈ totalInvestido + ganhoJuros', () => {
    fc.assert(
      fc.property(entradaArb, (e) => {
        const r = simular({ ...e, tipoProduto: 'CDB' });
        const diff = Math.abs(r.valorFinalBruto - (r.totalInvestido + r.ganhoJuros));
        return diff < 1e-6;
      }),
      { numRuns: 150 },
    );
  });

  it('valorFinalLiquido <= valorFinalBruto', () => {
    fc.assert(
      fc.property(entradaArb, (e) => {
        const r = simular({ ...e, tipoProduto: 'CDB' });
        return r.valorFinalLiquido <= r.valorFinalBruto + 1e-6;
      }),
      { numRuns: 150 },
    );
  });

  it.each(['LCI', 'LCA'] as TipoProduto[])(
    '%s: impostoRenda === 0 e iof === 0 sempre',
    (tipo) => {
      fc.assert(
        fc.property(entradaArb, (e) => {
          const r = simular({ ...e, tipoProduto: tipo });
          return r.impostoRenda === 0 && r.iof === 0;
        }),
        { numRuns: 120 },
      );
    },
  );

  it('CDB: prazo > 30 dias (>= 2 meses) -> iof === 0', () => {
    fc.assert(
      fc.property(
        fc.record({
          montanteInicial: fc.double({ min: 100, max: 100_000, noNaN: true }),
          aporteMensal: fc.double({ min: 0, max: 1_000, noNaN: true }),
          taxaJurosMensal: fc.double({ min: 0, max: 0.05, noNaN: true }),
          mesesAplicacao: fc.integer({ min: 2, max: 240 }),
        }),
        (e) => simular({ ...e, tipoProduto: 'CDB' }).iof === 0,
      ),
      { numRuns: 120 },
    );
  });

  it('valorFinalLiquido monotonico em aporteMensal', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 100, max: 100_000, noNaN: true }),
        fc.double({ min: 0.0001, max: 0.03, noNaN: true }),
        fc.integer({ min: 6, max: 120 }),
        fc.double({ min: 0, max: 500, noNaN: true }),
        (montanteInicial, taxa, meses, deltaAporte) => {
          const baseEntrada = {
            montanteInicial,
            taxaJurosMensal: taxa,
            mesesAplicacao: meses,
            tipoProduto: 'CDB' as const,
          };
          const a = simular({ ...baseEntrada, aporteMensal: 100 });
          const b = simular({ ...baseEntrada, aporteMensal: 100 + deltaAporte });
          return b.valorFinalLiquido >= a.valorFinalLiquido - 1e-6;
        },
      ),
      { numRuns: 120 },
    );
  });
});
