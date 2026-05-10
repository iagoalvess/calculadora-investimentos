import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TelaObjetivo } from '../TelaObjetivo';

async function preencher(user: ReturnType<typeof userEvent.setup>, vals: {
  objetivo: string;
  montante: string;
  meses: string;
  taxa: string;
}) {
  await user.type(screen.getByLabelText(/objetivo de valor liquido/i), vals.objetivo);
  await user.type(screen.getByLabelText(/montante inicial/i), vals.montante);
  await user.type(screen.getByLabelText(/meses/i), vals.meses);
  await user.type(screen.getByLabelText(/taxa mensal/i), vals.taxa);
}

describe('TelaObjetivo', () => {
  it('preencher e submeter exibe aporte calculado em BRL', async () => {
    const user = userEvent.setup();
    render(<TelaObjetivo />);
    await preencher(user, {
      objetivo: '20000',
      montante: '5000',
      meses: '24',
      taxa: '1',
    });
    await user.click(screen.getByRole('button', { name: /calcular aporte/i }));

    const aporte = await screen.findByTestId('aporteCalculado');
    expect(aporte.textContent).toMatch(/^R\$/);
  });

  it('objetivo inalcancavel exibe alerta e oculta tabela', async () => {
    const user = userEvent.setup();
    render(<TelaObjetivo />);
    await preencher(user, {
      objetivo: '999999999999',
      montante: '100',
      meses: '12',
      taxa: '0.1',
    });
    await user.click(screen.getByRole('button', { name: /calcular aporte/i }));

    expect(await screen.findByText(/inalcancavel/i)).toBeInTheDocument();
    expect(screen.queryByTestId('aporteCalculado')).not.toBeInTheDocument();
  });

  it('mudar prazo recalcula aporte', async () => {
    const user = userEvent.setup();
    render(<TelaObjetivo />);
    await preencher(user, {
      objetivo: '20000',
      montante: '5000',
      meses: '12',
      taxa: '1',
    });
    await user.click(screen.getByRole('button', { name: /calcular aporte/i }));
    const primeiro = (await screen.findByTestId('aporteCalculado')).textContent;

    await user.clear(screen.getByLabelText(/^meses$/i));
    await user.type(screen.getByLabelText(/^meses$/i), '36');
    await user.click(screen.getByRole('button', { name: /calcular aporte/i }));
    const segundo = screen.getByTestId('aporteCalculado').textContent;

    expect(segundo).not.toBe(primeiro);
  });

  it('LCI exige aporte <= CDB para mesmo objetivo', async () => {
    const user = userEvent.setup();
    render(<TelaObjetivo />);
    await preencher(user, {
      objetivo: '12000',
      montante: '5000',
      meses: '6',
      taxa: '1',
    });
    await user.click(screen.getByRole('button', { name: /calcular aporte/i }));
    const cdbValor = (await screen.findByTestId('aporteCalculado')).textContent ?? '';
    const cdb = Number(cdbValor.replace(/[R$\s.]/g, '').replace(',', '.'));

    await user.selectOptions(screen.getByLabelText(/produto/i), 'LCI');
    await user.click(screen.getByRole('button', { name: /calcular aporte/i }));
    const lciValor = screen.getByTestId('aporteCalculado').textContent ?? '';
    const lci = Number(lciValor.replace(/[R$\s.]/g, '').replace(',', '.'));

    expect(lci).toBeLessThanOrEqual(cdb);
  });
});
