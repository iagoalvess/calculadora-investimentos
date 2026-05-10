const FORMATTER = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatarMoeda(valor: number): string {
  if (!Number.isFinite(valor)) return 'R$ 0,00';
  return FORMATTER.format(valor);
}
