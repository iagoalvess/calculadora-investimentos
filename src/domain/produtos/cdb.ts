import type { RegrasProduto } from './types';

export const cdb: RegrasProduto = {
  tipo: 'CDB',
  aplicaIR: true,
  aplicaIOF: true,
  taxaMensalEfetiva: ({ taxaJurosMensal }) => taxaJurosMensal,
};
