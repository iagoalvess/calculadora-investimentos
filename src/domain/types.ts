import type { TipoProduto } from './produtos/types';

export interface EntradaSimulacao {
  montanteInicial: number;
  mesesAplicacao: number;
  taxaJurosMensal: number;
  aporteMensal?: number;
  tipoProduto?: TipoProduto;
  selicAnual?: number;
  percentualSelic?: number;
  tr?: number;
}

export interface PontoEvolucao {
  mes: number;
  saldoAcumulado: number;
  jurosAcumulados: number;
}

export interface ResultadoSimulacao {
  valorFinalBruto: number;
  valorFinalLiquido: number;
  impostoRenda: number;
  iof: number;
  totalInvestido: number;
  ganhoJuros: number;
  evolucao: PontoEvolucao[];
}
