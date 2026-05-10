import { render, screen } from '@testing-library/react';
import { TabelaComparativa } from '../TabelaComparativa';
import { compararCenarios } from '../../../domain';

describe('TabelaComparativa', () => {
  it('nao renderiza nada quando vazia', () => {
    const { container } = render(<TabelaComparativa ranking={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('vencedor recebe aria-label', () => {
    const ranking = compararCenarios([
      {
        nome: 'CDB',
        entrada: {
          montanteInicial: 1000,
          mesesAplicacao: 12,
          taxaJurosMensal: 0.01,
          tipoProduto: 'CDB',
        },
      },
      {
        nome: 'LCI',
        entrada: {
          montanteInicial: 1000,
          mesesAplicacao: 12,
          taxaJurosMensal: 0.01,
          tipoProduto: 'LCI',
        },
      },
    ]);
    render(<TabelaComparativa ranking={ranking} />);
    const vencedores = screen.getAllByLabelText('vencedor');
    expect(vencedores.length).toBeGreaterThanOrEqual(1);
  });

  it('renderiza linha por cenario', () => {
    const ranking = compararCenarios([
      {
        nome: 'A',
        entrada: {
          montanteInicial: 1000,
          mesesAplicacao: 12,
          taxaJurosMensal: 0.01,
          tipoProduto: 'CDB',
        },
      },
      {
        nome: 'B',
        entrada: {
          montanteInicial: 1000,
          mesesAplicacao: 12,
          taxaJurosMensal: 0.01,
          tipoProduto: 'LCI',
        },
      },
      {
        nome: 'C',
        entrada: {
          montanteInicial: 1000,
          mesesAplicacao: 12,
          taxaJurosMensal: 0.01,
          tipoProduto: 'LCA',
        },
      },
    ]);
    render(<TabelaComparativa ranking={ranking} />);
    expect(screen.getByTestId('linha-A')).toBeInTheDocument();
    expect(screen.getByTestId('linha-B')).toBeInTheDocument();
    expect(screen.getByTestId('linha-C')).toBeInTheDocument();
  });
});
