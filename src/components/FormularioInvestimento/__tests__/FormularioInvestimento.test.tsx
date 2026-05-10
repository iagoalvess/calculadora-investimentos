import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormularioInvestimento } from '../FormularioInvestimento';

describe('FormularioInvestimento', () => {
  it('renderiza os 4 campos rotulados', () => {
    render(<FormularioInvestimento onSubmit={() => {}} />);
    expect(screen.getByLabelText(/montante inicial/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/meses de aplicacao/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/taxa de juros mensal/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/aporte mensal/i)).toBeInTheDocument();
  });

  it('submit chama onSubmit com valores convertidos para numero', async () => {
    const onSubmit = jest.fn();
    const user = userEvent.setup();
    render(<FormularioInvestimento onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/montante inicial/i), '1000');
    await user.type(screen.getByLabelText(/meses de aplicacao/i), '12');
    await user.type(screen.getByLabelText(/taxa de juros mensal/i), '1');
    await user.type(screen.getByLabelText(/aporte mensal/i), '100');
    await user.click(screen.getByRole('button', { name: /simular/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      montanteInicial: 1000,
      mesesAplicacao: 12,
      taxaJurosMensal: 0.01,
      aporteMensal: 100,
    });
  });

  it('campo obrigatorio vazio bloqueia submit e exibe mensagem', async () => {
    const onSubmit = jest.fn();
    const user = userEvent.setup();
    render(<FormularioInvestimento onSubmit={onSubmit} />);
    await user.click(screen.getByRole('button', { name: /simular/i }));
    expect(onSubmit).not.toHaveBeenCalled();
    const alertas = screen.getAllByRole('alert');
    expect(alertas.length).toBeGreaterThanOrEqual(3);
  });

  it('aporte vazio e aceito como 0', async () => {
    const onSubmit = jest.fn();
    const user = userEvent.setup();
    render(<FormularioInvestimento onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText(/montante inicial/i), '500');
    await user.type(screen.getByLabelText(/meses de aplicacao/i), '6');
    await user.type(screen.getByLabelText(/taxa de juros mensal/i), '0.5');
    await user.click(screen.getByRole('button', { name: /simular/i }));
    expect(onSubmit).toHaveBeenCalledWith({
      montanteInicial: 500,
      mesesAplicacao: 6,
      taxaJurosMensal: 0.005,
      aporteMensal: 0,
    });
  });

  it('valor negativo bloqueia submit', async () => {
    const onSubmit = jest.fn();
    const user = userEvent.setup();
    render(<FormularioInvestimento onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText(/montante inicial/i), '-100');
    await user.type(screen.getByLabelText(/meses de aplicacao/i), '6');
    await user.type(screen.getByLabelText(/taxa de juros mensal/i), '1');
    await user.click(screen.getByRole('button', { name: /simular/i }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(
      screen.getByLabelText(/montante inicial/i),
    ).toHaveAttribute('aria-invalid', 'true');
  });

  it('meses nao inteiros bloqueia submit', async () => {
    const onSubmit = jest.fn();
    const user = userEvent.setup();
    render(<FormularioInvestimento onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText(/montante inicial/i), '1000');
    await user.type(screen.getByLabelText(/meses de aplicacao/i), '12.5');
    await user.type(screen.getByLabelText(/taxa de juros mensal/i), '1');
    await user.click(screen.getByRole('button', { name: /simular/i }));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
