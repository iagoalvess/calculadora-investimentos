import { cdb } from './cdb';
import { lci } from './lci';
import { lca } from './lca';
import { poupanca } from './poupanca';
import { tesouroSelic } from './tesouroSelic';
import type { RegrasProduto, TipoProduto } from './types';

const REGISTRY: Record<TipoProduto, RegrasProduto> = {
  CDB: cdb,
  LCI: lci,
  LCA: lca,
  POUPANCA: poupanca,
  TESOURO_SELIC: tesouroSelic,
};

export const TIPOS_PRODUTO: TipoProduto[] = [
  'CDB',
  'LCI',
  'LCA',
  'POUPANCA',
  'TESOURO_SELIC',
];

export function obterRegras(tipo: TipoProduto): RegrasProduto {
  const regras = REGISTRY[tipo];
  if (!regras) {
    throw new Error(`tipo de produto desconhecido: ${tipo}`);
  }
  return regras;
}

export type { RegrasProduto, TipoProduto, ContextoTaxa } from './types';
