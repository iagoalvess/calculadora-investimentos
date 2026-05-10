export type {
  EntradaSimulacao,
  ResultadoSimulacao,
  PontoEvolucao,
} from './types';

export { calcularJurosCompostos } from './jurosCompostos';
export { calcularComAportes } from './aportes';
export { aliquotaIR, calcularIR } from './impostoRenda';
export { simular } from './simulacao';
