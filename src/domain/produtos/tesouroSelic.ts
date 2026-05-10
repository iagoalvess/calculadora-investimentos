import type { RegrasProduto } from './types';

function selicAnualParaMensal(selicAnual: number): number {
  return Math.pow(1 + selicAnual, 1 / 12) - 1;
}

export const tesouroSelic: RegrasProduto = {
  tipo: 'TESOURO_SELIC',
  aplicaIR: true,
  aplicaIOF: true,
  taxaMensalEfetiva: ({ selicAnual = 0, percentualSelic = 1 }) => {
    if (selicAnual < 0) {
      throw new Error('selicAnual nao pode ser negativa');
    }
    if (percentualSelic < 0) {
      throw new Error('percentualSelic nao pode ser negativo');
    }
    return percentualSelic * selicAnualParaMensal(selicAnual);
  },
};
