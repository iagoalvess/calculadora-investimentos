import fc from 'fast-check';
import { compararCenarios, type CenarioEntrada } from '../../comparador';
import type { TipoProduto } from '../../produtos';

const tiposArb = fc.constantFrom<TipoProduto>('CDB', 'LCI', 'LCA');

const cenarioArb = fc.tuple(
  fc.string({ minLength: 1, maxLength: 12 }),
  tiposArb,
  fc.double({ min: 0.001, max: 0.03, noNaN: true }),
  fc.integer({ min: 6, max: 60 }),
).map(([nome, tipo, taxa, meses]): CenarioEntrada => ({
  nome,
  entrada: {
    montanteInicial: 1000,
    taxaJurosMensal: taxa,
    mesesAplicacao: meses,
    tipoProduto: tipo,
  },
}));

function nomesUnicos(cenarios: CenarioEntrada[]): CenarioEntrada[] {
  return cenarios.map((c, i) => ({ ...c, nome: `${c.nome}_${i}` }));
}

describe('Propriedade: comparador', () => {
  it('permutar nao muda o conjunto de vencedores', () => {
    fc.assert(
      fc.property(
        fc.array(cenarioArb, { minLength: 2, maxLength: 5 }),
        fc.array(fc.integer(), { minLength: 2, maxLength: 5 }),
        (cenarios, perm) => {
          const xs = nomesUnicos(cenarios);
          const indices = xs.map((_, i) => i)
            .sort((a, b) => (perm[a % perm.length] ?? 0) - (perm[b % perm.length] ?? 0));
          const ys = indices.map((i) => xs[i]!);
          const r1 = compararCenarios(xs);
          const r2 = compararCenarios(ys);
          const top1 = r1.filter((c) => c.posicao === 1).map((c) => c.nome).sort();
          const top2 = r2.filter((c) => c.posicao === 1).map((c) => c.nome).sort();
          return JSON.stringify(top1) === JSON.stringify(top2);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('adicionar cenario com taxa 0 (pior) nao muda posicoes existentes', () => {
    fc.assert(
      fc.property(
        fc.array(cenarioArb, { minLength: 2, maxLength: 4 }),
        (cenarios) => {
          const xs = nomesUnicos(cenarios);
          const ruim: CenarioEntrada = {
            nome: '__pior__',
            entrada: {
              montanteInicial: 1000,
              taxaJurosMensal: 0,
              mesesAplicacao: 6,
              tipoProduto: 'CDB',
            },
          };
          const r1 = compararCenarios(xs);
          const r2 = compararCenarios([...xs, ruim]);
          for (const c of r1) {
            const correspondente = r2.find((x) => x.nome === c.nome)!;
            if (correspondente.posicao !== c.posicao) return false;
          }
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });
});
