import type { RegrasProduto } from './types';

const SELIC_LIMITE_ANUAL = 0.085;

function selicAnualParaMensal(selicAnual: number): number {
  return Math.pow(1 + selicAnual, 1 / 12) - 1;
}

export const poupanca: RegrasProduto = {
  tipo: 'POUPANCA',
  aplicaIR: false,
  aplicaIOF: false,
  taxaMensalEfetiva: ({ selicAnual = 0, tr = 0 }) => {
    if (selicAnual < 0) {
      throw new Error('selicAnual nao pode ser negativa');
    }
    if (selicAnual > SELIC_LIMITE_ANUAL) {
      return 0.005 + tr;
    }
    return 0.7 * selicAnualParaMensal(selicAnual) + tr;
  },
};
