import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

const norm = (s: string | null) => (s ?? '').replace(/\s/g, ' ');

describe('App (integracao)', () => {
  it('inicia sem resultado e exibe placeholder', () => {
    render(<App />);
    expect(screen.getByText(/preencha os campos/i)).toBeInTheDocument();
  });

  it('preencher e submeter exibe Card e Tabela', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText(/montante inicial/i), '1000');
    await user.type(screen.getByLabelText(/meses de aplicacao/i), '12');
    await user.type(screen.getByLabelText(/taxa de juros mensal/i), '1');
    await user.click(screen.getByRole('button', { name: /simular/i }));

    expect(screen.getByTestId('valorFinalBruto')).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('Card e Tabela mostram dados consistentes (ultima linha = bruto)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText(/montante inicial/i), '1000');
    await user.type(screen.getByLabelText(/meses de aplicacao/i), '12');
    await user.type(screen.getByLabelText(/taxa de juros mensal/i), '1');
    await user.click(screen.getByRole('button', { name: /simular/i }));

    const bruto = norm(screen.getByTestId('valorFinalBruto').textContent);
    const ultimaLinha = screen.getByTestId('linha-mes-12');
    expect(ultimaLinha.textContent).toContain(bruto.replace('R$ ', '').trim());
  });

  it('segunda submissao atualiza os resultados', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText(/montante inicial/i), '1000');
    await user.type(screen.getByLabelText(/meses de aplicacao/i), '12');
    await user.type(screen.getByLabelText(/taxa de juros mensal/i), '1');
    await user.click(screen.getByRole('button', { name: /simular/i }));
    const primeiroBruto = norm(screen.getByTestId('valorFinalBruto').textContent);

    await user.clear(screen.getByLabelText(/meses de aplicacao/i));
    await user.type(screen.getByLabelText(/meses de aplicacao/i), '24');
    await user.click(screen.getByRole('button', { name: /simular/i }));
    const segundoBruto = norm(screen.getByTestId('valorFinalBruto').textContent);

    expect(segundoBruto).not.toBe(primeiroBruto);
  });
});
