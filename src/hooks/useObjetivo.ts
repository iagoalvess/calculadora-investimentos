import { useMemo } from 'react';
import {
  calcularAporteParaObjetivo,
  type EntradaObjetivo,
  type ResultadoObjetivo,
} from '../domain';

export function useObjetivo(
  entrada: EntradaObjetivo | null,
): ResultadoObjetivo | null {
  return useMemo(() => {
    if (entrada === null) return null;
    return calcularAporteParaObjetivo(entrada);
  }, [entrada]);
}
