import { calcularComAportes } from './aportes';
import { calcularIR } from './impostoRenda';
import { calcularIOF } from './iof';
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

  const iof = regras.aplicaIOF ? calcularIOF(ganhoJuros, diasAplicado) : 0;
  const ganhoAposIOF = ganhoJuros - iof;
  const impostoRenda = regras.aplicaIR ? calcularIR(ganhoAposIOF, diasAplicado) : 0;
  const valorFinalLiquido = valorFinal - iof - impostoRenda;

  return {
    valorFinalBruto: valorFinal,
    valorFinalLiquido,
    impostoRenda,
    iof,
    totalInvestido,
    ganhoJuros,
    evolucao,
  };
}
