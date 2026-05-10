import fc from 'fast-check';
import { calcularAporteParaObjetivo } from '../../objetivo';
import { simular } from '../../simulacao';

describe('Propriedade: objetivo', () => {
  it('round-trip: aporte sugerido satisfaz o objetivo (quando atinge)', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 1000, max: 200_000, noNaN: true }),
        fc.double({ min: 100, max: 50_000, noNaN: true }),
        fc.double({ min: 0.001, max: 0.025, noNaN: true }),
        fc.integer({ min: 6, max: 60 }),
        (objetivoLiquido, montanteInicial, taxa, meses) => {
          const r = calcularAporteParaObjetivo({
            objetivoLiquido,
            montanteInicial,
            taxaJurosMensal: taxa,
            mesesAplicacao: meses,
            tipoProduto: 'CDB',
          });
          if (!r.atingeObjetivo) return true;
          const s = simular({
            montanteInicial,
            taxaJurosMensal: taxa,
            mesesAplicacao: meses,
            aporteMensal: r.aporteMensal,
            tipoProduto: 'CDB',
          });
          return s.valorFinalLiquido >= objetivoLiquido - 0.5;
        },
      ),
      { numRuns: 80 },
    );
  });
});
