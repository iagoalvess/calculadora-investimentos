import { renderHook } from '@testing-library/react';
import { useSimulacao } from '../useSimulacao';
import { simular } from '../../domain';

describe('useSimulacao', () => {
  it('entrada null retorna null', () => {
    const { result } = renderHook(() => useSimulacao(null));
    expect(result.current).toBeNull();
  });

  it('entrada valida retorna o mesmo de simular()', () => {
    const entrada = {
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 12,
      aporteMensal: 100,
    };
    const { result } = renderHook(() => useSimulacao(entrada));
    expect(result.current).toEqual(simular(entrada));
  });

  it('mudanca de entrada recalcula', () => {
    const inicial = {
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 12,
    };
    const { result, rerender } = renderHook(
      ({ entrada }) => useSimulacao(entrada),
      { initialProps: { entrada: inicial as typeof inicial | null } },
    );
    const primeiro = result.current;

    const novo = { ...inicial, mesesAplicacao: 24 };
    rerender({ entrada: novo });
    expect(result.current).not.toBeNull();
    expect(result.current!.valorFinalBruto).not.toBe(primeiro!.valorFinalBruto);
  });
});
