import { calcularComAportes } from './aportes';
import { calcularIR } from './impostoRenda';
import type { EntradaSimulacao, ResultadoSimulacao } from './types';

const DIAS_POR_MES = 30;

export function simular(entrada: EntradaSimulacao): ResultadoSimulacao {
  const {
    montanteInicial,
    mesesAplicacao,
    taxaJurosMensal,
    aporteMensal = 0,
  } = entrada;

  const { valorFinal, totalAportado, evolucao } = calcularComAportes(
    montanteInicial,
    taxaJurosMensal,
    mesesAplicacao,
    aporteMensal,
  );

  const totalInvestido = montanteInicial + totalAportado;
  const ganhoJuros = valorFinal - totalInvestido;
  const diasAplicado = mesesAplicacao * DIAS_POR_MES;
  const impostoRenda = calcularIR(ganhoJuros, diasAplicado);
  const valorFinalLiquido = valorFinal - impostoRenda;

  return {
    valorFinalBruto: valorFinal,
    valorFinalLiquido,
    impostoRenda,
    totalInvestido,
    ganhoJuros,
    evolucao,
  };
}
