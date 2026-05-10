import { simular } from './simulacao';
import type { TipoProduto } from './produtos';

export interface EntradaObjetivo {
  objetivoLiquido: number;
  montanteInicial: number;
  taxaJurosMensal: number;
  mesesAplicacao: number;
  tipoProduto?: TipoProduto;
  selicAnual?: number;
  percentualSelic?: number;
  tr?: number;
}

export interface ResultadoObjetivo {
  aporteMensal: number;
  atingeObjetivo: boolean;
  valorFinalLiquidoEstimado: number;
  iteracoes: number;
}

const APORTE_MAXIMO = 1_000_000;
const TOLERANCIA = 0.01;
const MAX_ITERACOES = 80;

function liquidoCom(aporte: number, base: EntradaObjetivo): number {
  const r = simular({
    montanteInicial: base.montanteInicial,
    mesesAplicacao: base.mesesAplicacao,
    taxaJurosMensal: base.taxaJurosMensal,
    aporteMensal: aporte,
    tipoProduto: base.tipoProduto,
    selicAnual: base.selicAnual,
    percentualSelic: base.percentualSelic,
    tr: base.tr,
  });
  return r.valorFinalLiquido;
}

export function calcularAporteParaObjetivo(
  entrada: EntradaObjetivo,
): ResultadoObjetivo {
  if (entrada.objetivoLiquido < 0) {
    throw new Error('objetivoLiquido nao pode ser negativo');
  }

  const liquidoSemAporte = liquidoCom(0, entrada);
  if (liquidoSemAporte >= entrada.objetivoLiquido - TOLERANCIA) {
    return {
      aporteMensal: 0,
      atingeObjetivo: true,
      valorFinalLiquidoEstimado: liquidoSemAporte,
      iteracoes: 0,
    };
  }

  const liquidoMaximo = liquidoCom(APORTE_MAXIMO, entrada);
  if (liquidoMaximo < entrada.objetivoLiquido - TOLERANCIA) {
    return {
      aporteMensal: APORTE_MAXIMO,
      atingeObjetivo: false,
      valorFinalLiquidoEstimado: liquidoMaximo,
      iteracoes: 0,
    };
  }

  let baixo = 0;
  let alto = APORTE_MAXIMO;
  let melhor = APORTE_MAXIMO;
  let melhorLiquido = liquidoMaximo;
  let iteracoes = 0;

  while (alto - baixo > 0.005 && iteracoes < MAX_ITERACOES) {
    iteracoes++;
    const meio = (baixo + alto) / 2;
    const liquido = liquidoCom(meio, entrada);
    if (liquido >= entrada.objetivoLiquido - TOLERANCIA) {
      alto = meio;
      melhor = meio;
      melhorLiquido = liquido;
    } else {
      baixo = meio;
    }
  }

  return {
    aporteMensal: Math.ceil(melhor * 100) / 100,
    atingeObjetivo: true,
    valorFinalLiquidoEstimado: melhorLiquido,
    iteracoes,
  };
}
