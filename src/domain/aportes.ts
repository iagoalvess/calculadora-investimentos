import type { PontoEvolucao } from './types';

export interface ResultadoComAportes {
  valorFinal: number;
  totalAportado: number;
  evolucao: PontoEvolucao[];
}

export function calcularComAportes(
  principal: number,
  taxaMensal: number,
  meses: number,
  aporte: number,
): ResultadoComAportes {
  if (principal < 0) throw new Error('principal nao pode ser negativo');
  if (taxaMensal < 0) throw new Error('taxa nao pode ser negativa');
  if (aporte < 0) throw new Error('aporte nao pode ser negativo');
  if (meses < 0 || !Number.isInteger(meses)) {
    throw new Error('meses deve ser inteiro nao negativo');
  }

  const evolucao: PontoEvolucao[] = [];
  let saldo = principal;

  for (let mes = 1; mes <= meses; mes++) {
    const jurosDoMes = saldo * taxaMensal;
    saldo = saldo + jurosDoMes + aporte;
    const totalAportadoAteAqui = aporte * mes;
    const jurosAcumulados = saldo - principal - totalAportadoAteAqui;
    evolucao.push({
      mes,
      saldoAcumulado: saldo,
      jurosAcumulados,
    });
  }

  return {
    valorFinal: saldo,
    totalAportado: aporte * meses,
    evolucao,
  };
}
