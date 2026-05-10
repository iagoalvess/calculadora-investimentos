import { simular } from './simulacao';
import type { EntradaSimulacao, ResultadoSimulacao } from './types';

export interface CenarioEntrada {
  nome: string;
  entrada: EntradaSimulacao;
}

export interface RankingCenario {
  nome: string;
  posicao: number;
  valorFinalLiquido: number;
  resultado: ResultadoSimulacao;
}

export function compararCenarios(
  cenarios: CenarioEntrada[],
): RankingCenario[] {
  if (cenarios.length === 0) return [];

  const com = cenarios.map((c, idx) => ({
    nome: c.nome,
    ordemOriginal: idx,
    resultado: simular(c.entrada),
  }));

  const ordenados = com
    .map((c) => ({
      ...c,
      valorFinalLiquido: c.resultado.valorFinalLiquido,
    }))
    .sort((a, b) => {
      if (b.valorFinalLiquido !== a.valorFinalLiquido) {
        return b.valorFinalLiquido - a.valorFinalLiquido;
      }
      return a.ordemOriginal - b.ordemOriginal;
    });

  let posicaoAtual = 0;
  let ultimoLiquido: number | null = null;

  return ordenados.map((c, idx) => {
    if (
      ultimoLiquido === null ||
      Math.abs(c.valorFinalLiquido - ultimoLiquido) > 0.005
    ) {
      posicaoAtual = idx + 1;
      ultimoLiquido = c.valorFinalLiquido;
    }
    return {
      nome: c.nome,
      posicao: posicaoAtual,
      valorFinalLiquido: c.valorFinalLiquido,
      resultado: c.resultado,
    };
  });
}
