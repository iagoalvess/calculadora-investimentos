import { useMemo } from 'react';
import { simular } from '../domain';
import type { EntradaSimulacao, ResultadoSimulacao } from '../domain';

export function useSimulacao(
  entrada: EntradaSimulacao | null,
): ResultadoSimulacao | null {
  return useMemo(() => {
    if (entrada === null) return null;
    return simular(entrada);
  }, [entrada]);
}
