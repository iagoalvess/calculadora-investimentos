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

  it('submit chama onSubmit com valores convertidos para numero (CDB default)', async () => {
    const onSubmit = jest.fn();
    const user = userEvent.setup();
    render(<FormularioInvestimento onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/montante inicial/i), '1000');
    await user.type(screen.getByLabelText(/meses de aplicacao/i), '12');
    await user.type(screen.getByLabelText(/taxa de juros mensal/i), '1');
    await user.type(screen.getByLabelText(/aporte mensal/i), '100');
    await user.click(screen.getByRole('button', { name: /simular/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        tipoProduto: 'CDB',
        montanteInicial: 1000,
        mesesAplicacao: 12,
        taxaJurosMensal: 0.01,
        aporteMensal: 100,
      }),
    );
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
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        tipoProduto: 'CDB',
        montanteInicial: 500,
        mesesAplicacao: 6,
        taxaJurosMensal: 0.005,
        aporteMensal: 0,
      }),
    );
  });

  it('select renderiza os 5 produtos', () => {
    render(<FormularioInvestimento onSubmit={() => {}} />);
    const select = screen.getByLabelText(/produto/i) as HTMLSelectElement;
    const opcoes = Array.from(select.options).map((o) => o.value);
    expect(opcoes).toEqual(['CDB', 'LCI', 'LCA', 'POUPANCA', 'TESOURO_SELIC']);
  });

  it('selecionar Poupanca revela Selic e oculta taxa manual', async () => {
    const user = userEvent.setup();
    render(<FormularioInvestimento onSubmit={() => {}} />);
    await user.selectOptions(screen.getByLabelText(/produto/i), 'POUPANCA');

    expect(screen.getByLabelText(/selic anual/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/taxa de juros mensal/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/^tr mensal/i)).toBeInTheDocument();
  });

  it('selecionar Tesouro Selic revela Selic e % da Selic', async () => {
    const user = userEvent.setup();
    render(<FormularioInvestimento onSubmit={() => {}} />);
    await user.selectOptions(screen.getByLabelText(/produto/i), 'TESOURO_SELIC');

    expect(screen.getByLabelText(/selic anual/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/% da selic/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/taxa de juros mensal/i)).not.toBeInTheDocument();
  });

  it('voltar para CDB volta ao formulario base', async () => {
    const user = userEvent.setup();
    render(<FormularioInvestimento onSubmit={() => {}} />);
    await user.selectOptions(screen.getByLabelText(/produto/i), 'POUPANCA');
    await user.selectOptions(screen.getByLabelText(/produto/i), 'CDB');
    expect(screen.getByLabelText(/taxa de juros mensal/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/selic anual/i)).not.toBeInTheDocument();
  });

  it('Poupanca submete com Selic e tipoProduto correto', async () => {
    const onSubmit = jest.fn();
    const user = userEvent.setup();
    render(<FormularioInvestimento onSubmit={onSubmit} />);
    await user.selectOptions(screen.getByLabelText(/produto/i), 'POUPANCA');
    await user.type(screen.getByLabelText(/montante inicial/i), '1000');
    await user.type(screen.getByLabelText(/meses de aplicacao/i), '12');
    await user.type(screen.getByLabelText(/selic anual/i), '13');
    await user.click(screen.getByRole('button', { name: /simular/i }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        tipoProduto: 'POUPANCA',
        selicAnual: 0.13,
      }),
    );
  });

  it('Selic negativa bloqueia submit', async () => {
    const onSubmit = jest.fn();
    const user = userEvent.setup();
    render(<FormularioInvestimento onSubmit={onSubmit} />);
    await user.selectOptions(screen.getByLabelText(/produto/i), 'POUPANCA');
    await user.type(screen.getByLabelText(/montante inicial/i), '1000');
    await user.type(screen.getByLabelText(/meses de aplicacao/i), '12');
    await user.type(screen.getByLabelText(/selic anual/i), '-3');
    await user.click(screen.getByRole('button', { name: /simular/i }));
    expect(onSubmit).not.toHaveBeenCalled();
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
