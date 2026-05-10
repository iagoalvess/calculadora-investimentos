export type {
  EntradaSimulacao,
  ResultadoSimulacao,
  PontoEvolucao,
} from './types';

export type { TipoProduto, RegrasProduto, ContextoTaxa } from './produtos';
export { TIPOS_PRODUTO, obterRegras } from './produtos';

export { calcularJurosCompostos } from './jurosCompostos';
export { calcularComAportes } from './aportes';
export { aliquotaIR, calcularIR } from './impostoRenda';
export { simular } from './simulacao';
