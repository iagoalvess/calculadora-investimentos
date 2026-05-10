import { renderHook } from '@testing-library/react';
import { useObjetivo } from '../useObjetivo';

describe('useObjetivo', () => {
  it('null -> null', () => {
    const { result } = renderHook(() => useObjetivo(null));
    expect(result.current).toBeNull();
  });

  it('entrada valida retorna aporte', () => {
    const { result } = renderHook(() =>
      useObjetivo({
        objetivoLiquido: 20000,
        montanteInicial: 5000,
        taxaJurosMensal: 0.01,
        mesesAplicacao: 24,
        tipoProduto: 'CDB',
      }),
    );
    expect(result.current).not.toBeNull();
    expect(result.current!.aporteMensal).toBeGreaterThanOrEqual(0);
  });
});
