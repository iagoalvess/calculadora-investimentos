import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TelaComparacao } from '../TelaComparacao';

describe('TelaComparacao', () => {
  it('inicia com 2 cenarios e calcula vencedor ao comparar', async () => {
    const user = userEvent.setup();
    render(<TelaComparacao />);
    await user.click(screen.getByRole('button', { name: /^comparar$/i }));

    const linhas = screen.getAllByLabelText('vencedor');
    expect(linhas.length).toBeGreaterThanOrEqual(1);
  });

  it('adicionar cenario amplia a lista', async () => {
    const user = userEvent.setup();
    render(<TelaComparacao />);
    await user.click(screen.getByRole('button', { name: /adicionar cenario/i }));
    expect(screen.getByLabelText(/remover cenario 3/i)).toBeInTheDocument();
  });

  it('remover cenario reduz a lista', async () => {
    const user = userEvent.setup();
    render(<TelaComparacao />);
    await user.click(screen.getByLabelText(/remover lci 95%/i));
    expect(screen.queryByLabelText(/remover lci 95%/i)).not.toBeInTheDocument();
  });

  it('limite de 4 cenarios bloqueia o quinto', async () => {
    const user = userEvent.setup();
    render(<TelaComparacao />);
    await user.click(screen.getByRole('button', { name: /adicionar cenario/i }));
    await user.click(screen.getByRole('button', { name: /adicionar cenario/i }));
    expect(
      screen.getByRole('button', { name: /adicionar cenario/i }),
    ).toBeDisabled();
  });

  it('LCI vence CDB com mesma taxa', async () => {
    const user = userEvent.setup();
    render(<TelaComparacao />);
    // Por padrao tem CDB 100% e LCI 95%; vamos forcar CDB e LCI com mesma taxa
    const taxas = screen.getAllByLabelText(/taxa mensal/i);
    await user.clear(taxas[0]!);
    await user.type(taxas[0]!, '1');
    await user.clear(taxas[1]!);
    await user.type(taxas[1]!, '1');
    await user.click(screen.getByRole('button', { name: /^comparar$/i }));

    const primeiraLinha = screen.getAllByRole('row')[1]!;
    expect(primeiraLinha.textContent).toMatch(/LCI/);
  });
});
