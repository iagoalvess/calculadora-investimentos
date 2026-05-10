import fc from 'fast-check';
import { calcularJurosCompostos } from '../../jurosCompostos';

describe('Propriedade: juros compostos', () => {
  it('crescimento monotono em meses para taxa positiva', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 100, max: 1_000_000, noNaN: true }),
        fc.double({ min: 0.0001, max: 0.05, noNaN: true }),
        fc.integer({ min: 1, max: 599 }),
        (principal, taxa, meses) => {
          const a = calcularJurosCompostos(principal, taxa, meses);
          const b = calcularJurosCompostos(principal, taxa, meses + 1);
          return b > a;
        },
      ),
      { numRuns: 120 },
    );
  });

  it('taxa 0 sempre retorna principal', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1_000_000, noNaN: true }),
        fc.integer({ min: 0, max: 600 }),
        (principal, meses) =>
          calcularJurosCompostos(principal, 0, meses) === principal,
      ),
      { numRuns: 100 },
    );
  });
});
