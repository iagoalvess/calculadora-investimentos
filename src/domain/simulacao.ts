import { calcularComAportes } from './aportes';
import { calcularIR } from './impostoRenda';
import { obterRegras } from './produtos';
import type { EntradaSimulacao, ResultadoSimulacao } from './types';

const DIAS_POR_MES = 30;

export function simular(entrada: EntradaSimulacao): ResultadoSimulacao {
  const {
    montanteInicial,
    mesesAplicacao,
    taxaJurosMensal,
    aporteMensal = 0,
    tipoProduto = 'CDB',
    selicAnual,
    percentualSelic,
    tr,
  } = entrada;

  const regras = obterRegras(tipoProduto);
  const taxaEfetiva = regras.taxaMensalEfetiva({
    taxaJurosMensal,
    selicAnual,
    percentualSelic,
    tr,
  });

  const { valorFinal, totalAportado, evolucao } = calcularComAportes(
    montanteInicial,
    taxaEfetiva,
    mesesAplicacao,
    aporteMensal,
  );

  const totalInvestido = montanteInicial + totalAportado;
  const ganhoJuros = valorFinal - totalInvestido;
  const diasAplicado = mesesAplicacao * DIAS_POR_MES;
  const impostoRenda = regras.aplicaIR ? calcularIR(ganhoJuros, diasAplicado) : 0;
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
