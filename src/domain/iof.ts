const TABELA_IOF: number[] = [
  0.96, 0.93, 0.90, 0.86, 0.83, 0.80, 0.76, 0.73, 0.70, 0.66,
  0.63, 0.60, 0.56, 0.53, 0.51, 0.50, 0.46, 0.43, 0.40, 0.36,
  0.33, 0.30, 0.26, 0.23, 0.20, 0.16, 0.13, 0.10, 0.06, 0.03,
];

export function aliquotaIOF(diasAplicado: number): number {
  if (diasAplicado < 0 || !Number.isInteger(diasAplicado)) {
    throw new Error('diasAplicado deve ser inteiro nao negativo');
  }
  if (diasAplicado === 0) return TABELA_IOF[0]!;
  if (diasAplicado > 30) return 0;
  return TABELA_IOF[diasAplicado - 1]!;
}

export function calcularIOF(rendimento: number, diasAplicado: number): number {
  if (rendimento <= 0) return 0;
  return rendimento * aliquotaIOF(diasAplicado);
}
