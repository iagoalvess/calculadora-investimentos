export interface EntradaSimulacao {
  montanteInicial: number;
  mesesAplicacao: number;
  taxaJurosMensal: number;
  aporteMensal?: number;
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
  totalInvestido: number;
  ganhoJuros: number;
  evolucao: PontoEvolucao[];
}
