import { render, screen } from '@testing-library/react';
import { TabelaEvolucao } from '../TabelaEvolucao';
import { simular } from '../../../domain';

describe('TabelaEvolucao', () => {
  it('nao renderiza nada quando evolucao esta vazia', () => {
    const { container } = render(<TabelaEvolucao evolucao={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('numero de linhas e igual ao numero de meses', () => {
    const r = simular({
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 12,
      aporteMensal: 0,
    });
    render(<TabelaEvolucao evolucao={r.evolucao} />);
    const linhas = screen.getAllByTestId(/^linha-mes-/);
    expect(linhas).toHaveLength(12);
  });

  it('primeira linha corresponde ao mes 1', () => {
    const r = simular({
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 6,
      aporteMensal: 0,
    });
    render(<TabelaEvolucao evolucao={r.evolucao} />);
    expect(screen.getByTestId('linha-mes-1')).toBeInTheDocument();
  });

  it('ultima linha bate com valor final bruto', () => {
    const r = simular({
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 12,
      aporteMensal: 0,
    });
    render(<TabelaEvolucao evolucao={r.evolucao} />);
    const ultima = screen.getByTestId('linha-mes-12');
    const celulas = ultima.querySelectorAll('td');
    expect(celulas[1]?.textContent).toContain('1.126,83');
  });

  it('juros do mes cresce com o tempo (efeito composto)', () => {
    const r = simular({
      montanteInicial: 1000,
      taxaJurosMensal: 0.01,
      mesesAplicacao: 6,
      aporteMensal: 0,
    });
    render(<TabelaEvolucao evolucao={r.evolucao} />);
    const linhas = screen.getAllByTestId(/^linha-mes-/);
    const jurosColuna = linhas.map((l) => {
      const texto = l.querySelectorAll('td')[2]?.textContent ?? '0';
      return Number(
        texto.replace(/[R$\s.]/g, '').replace(',', '.'),
      );
    });
    for (let i = 1; i < jurosColuna.length; i++) {
      expect(jurosColuna[i]).toBeGreaterThan(jurosColuna[i - 1]!);
    }
  });
});
