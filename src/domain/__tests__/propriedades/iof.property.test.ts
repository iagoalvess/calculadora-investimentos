import fc from 'fast-check';
import { aliquotaIOF, calcularIOF } from '../../iof';
import { calcularIR } from '../../impostoRenda';

describe('Propriedade: IOF e IR', () => {
  it('aliquotaIOF sempre em [0, 0.96]', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1000 }), (dias) => {
        const a = aliquotaIOF(dias);
        return a >= 0 && a <= 0.96;
      }),
      { numRuns: 200 },
    );
  });

  it('IOF nunca excede 0.96 do rendimento', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1_000_000, noNaN: true }),
        fc.integer({ min: 0, max: 1000 }),
        (rendimento, dias) => {
          const iof = calcularIOF(rendimento, dias);
          return iof >= 0 && iof <= rendimento * 0.96 + 1e-6;
        },
      ),
      { numRuns: 200 },
    );
  });

  it('IR sempre em [0, 0.225 * max(rendimento, 0)]', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -1000, max: 1_000_000, noNaN: true }),
        fc.integer({ min: 0, max: 5000 }),
        (rendimento, dias) => {
          const ir = calcularIR(rendimento, dias);
          const teto = Math.max(rendimento, 0) * 0.225;
          return ir >= 0 && ir <= teto + 1e-6;
        },
      ),
      { numRuns: 200 },
    );
  });
});
