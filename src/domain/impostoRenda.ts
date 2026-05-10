export function aliquotaIR(diasAplicado: number): number {
  if (diasAplicado < 0 || !Number.isInteger(diasAplicado)) {
    throw new Error('diasAplicado deve ser inteiro nao negativo');
  }
  if (diasAplicado <= 180) return 0.225;
  if (diasAplicado <= 360) return 0.2;
  if (diasAplicado <= 720) return 0.175;
  return 0.15;
}

export function calcularIR(rendimento: number, diasAplicado: number): number {
  if (rendimento <= 0) return 0;
  return rendimento * aliquotaIR(diasAplicado);
}
