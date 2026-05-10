export type TipoProduto =
  | 'CDB'
  | 'LCI'
  | 'LCA'
  | 'POUPANCA'
  | 'TESOURO_SELIC';

export interface ContextoTaxa {
  taxaJurosMensal: number;
  selicAnual?: number;
  percentualSelic?: number;
  tr?: number;
}

export interface RegrasProduto {
  tipo: TipoProduto;
  aplicaIR: boolean;
  aplicaIOF: boolean;
  taxaMensalEfetiva(ctx: ContextoTaxa): number;
}
