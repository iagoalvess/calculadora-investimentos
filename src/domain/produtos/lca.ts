import type { RegrasProduto } from './types';

export const lca: RegrasProduto = {
  tipo: 'LCA',
  aplicaIR: false,
  aplicaIOF: false,
  taxaMensalEfetiva: ({ taxaJurosMensal }) => taxaJurosMensal,
};
