export function calcularJurosCompostos(
  principal: number,
  taxaMensal: number,
  meses: number,
): number {
  if (principal < 0) {
    throw new Error('principal nao pode ser negativo');
  }
  if (meses < 0 || !Number.isInteger(meses)) {
    throw new Error('meses deve ser inteiro nao negativo');
  }
  if (taxaMensal < 0) {
    throw new Error('taxa nao pode ser negativa');
  }
  if (principal === 0 || meses === 0) {
    return principal;
  }
  return principal * Math.pow(1 + taxaMensal, meses);
}
