import { render, screen } from '@testing-library/react';
import { CardResultado } from '../CardResultado';
import type { ResultadoSimulacao } from '../../../domain';

const RESULTADO: ResultadoSimulacao = {
  valorFinalBruto: 19835.41,
  valorFinalLiquido: 18583.71,
  impostoRenda: 1251.7,
  iof: 0,
  totalInvestido: 17000,
  ganhoJuros: 2835.41,
  evolucao: [],
};

const norm = (s: string | null) => (s ?? '').replace(/\s/g, ' ');

describe('CardResultado', () => {
  it('exibe placeholder quando resultado e null', () => {
    render(<CardResultado resultado={null} />);
    expect(screen.getByText(/preencha os campos/i)).toBeInTheDocument();
  });

  it('exibe valor bruto, liquido, ir, total investido e ganho em juros', () => {
    render(<CardResultado resultado={RESULTADO} />);
    expect(norm(screen.getByTestId('valorFinalBruto').textContent)).toBe(
      'R$ 19.835,41',
    );
    expect(norm(screen.getByTestId('valorFinalLiquido').textContent)).toBe(
      'R$ 18.583,71',
    );
    expect(norm(screen.getByTestId('impostoRenda').textContent)).toBe(
      'R$ 1.251,70',
    );
    expect(norm(screen.getByTestId('totalInvestido').textContent)).toBe(
      'R$ 17.000,00',
    );
    expect(norm(screen.getByTestId('ganhoJuros').textContent)).toBe(
      'R$ 2.835,41',
    );
  });

  it('formata em BRL', () => {
    render(<CardResultado resultado={RESULTADO} />);
    expect(norm(screen.getByTestId('valorFinalBruto').textContent)).toMatch(
      /^R\$ /,
    );
  });

  it('exibe IOF, mesmo quando zero', () => {
    render(<CardResultado resultado={RESULTADO} />);
    expect(norm(screen.getByTestId('iof').textContent)).toBe('R$ 0,00');
  });
});
