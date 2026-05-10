import type { RegrasProduto } from './types';

export const lci: RegrasProduto = {
  tipo: 'LCI',
  aplicaIR: false,
  aplicaIOF: false,
  taxaMensalEfetiva: ({ taxaJurosMensal }) => taxaJurosMensal,
};
