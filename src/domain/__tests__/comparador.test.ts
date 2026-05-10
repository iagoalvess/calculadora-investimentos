import { compararCenarios, type CenarioEntrada } from '../comparador';
import type { TipoProduto } from '../produtos';

const base = {
  montanteInicial: 1000,
  taxaJurosMensal: 0.01,
  mesesAplicacao: 12,
};

function cenario(nome: string, tipo: TipoProduto): CenarioEntrada {
  return { nome, entrada: { ...base, tipoProduto: tipo } };
}

describe('compararCenarios', () => {
  it('lista vazia -> resultado vazio', () => {
    expect(compararCenarios([])).toEqual([]);
  });

  it('ranking decrescente por valorFinalLiquido', () => {
    const r = compararCenarios([
      cenario('A', 'CDB'),
      cenario('B', 'LCI'),
      cenario('C', 'POUPANCA'),
    ]);
    for (let i = 1; i < r.length; i++) {
      expect(r[i - 1]!.valorFinalLiquido).toBeGreaterThanOrEqual(
        r[i]!.valorFinalLiquido,
      );
    }
  });

  it('LCI vence CDB de mesma taxa em prazo curto', () => {
    const r = compararCenarios([
      cenario('CDB 1%', 'CDB'),
      cenario('LCI 1%', 'LCI'),
    ]);
    expect(r[0]!.nome).toBe('LCI 1%');
    expect(r[0]!.posicao).toBe(1);
  });

  it('empate preserva ordem de entrada (LCI e LCA com mesma taxa)', () => {
    const r = compararCenarios([
      cenario('LCI', 'LCI'),
      cenario('LCA', 'LCA'),
    ]);
    expect(r[0]!.nome).toBe('LCI');
    expect(r[1]!.nome).toBe('LCA');
    expect(r[0]!.posicao).toBe(r[1]!.posicao);
  });

  it('invariante a permutacao: vencedor nao muda', () => {
    const a = cenario('A', 'CDB');
    const b = cenario('B', 'LCI');
    const c = cenario('C', 'POUPANCA');
    const r1 = compararCenarios([a, b, c]);
    const r2 = compararCenarios([c, a, b]);
    expect(r1[0]!.nome).toBe(r2[0]!.nome);
  });

  it('adicionar cenario pior nao muda posicoes anteriores', () => {
    const r1 = compararCenarios([cenario('LCI', 'LCI'), cenario('CDB', 'CDB')]);
    const r2 = compararCenarios([
      cenario('LCI', 'LCI'),
      cenario('CDB', 'CDB'),
      { nome: 'Ruim', entrada: { ...base, taxaJurosMensal: 0 } },
    ]);
    expect(r2[0]!.nome).toBe(r1[0]!.nome);
    expect(r2[1]!.nome).toBe(r1[1]!.nome);
  });

  it('transitividade das posicoes', () => {
    const r = compararCenarios([
      cenario('A', 'CDB'),
      cenario('B', 'LCI'),
      cenario('C', 'POUPANCA'),
      cenario('D', 'LCA'),
    ]);
    const pos = new Map(r.map((x) => [x.nome, x.posicao]));
    if (pos.get('A')! < pos.get('B')! && pos.get('B')! < pos.get('C')!) {
      expect(pos.get('A')!).toBeLessThan(pos.get('C')!);
    }
  });

  it('cenarios identicos recebem a mesma posicao (empate)', () => {
    const r = compararCenarios([
      cenario('CDB-A', 'CDB'),
      cenario('CDB-B', 'CDB'),
    ]);
    expect(r[0]!.posicao).toBe(r[1]!.posicao);
    expect(r[0]!.posicao).toBe(1);
  });

  it('um unico cenario tem posicao 1', () => {
    const r = compararCenarios([cenario('Sozinho', 'CDB')]);
    expect(r).toHaveLength(1);
    expect(r[0]!.posicao).toBe(1);
  });

  it('valorFinalLiquido bate com resultado.valorFinalLiquido', () => {
    const r = compararCenarios([cenario('A', 'CDB'), cenario('B', 'LCI')]);
    for (const item of r) {
      expect(item.valorFinalLiquido).toBe(item.resultado.valorFinalLiquido);
    }
  });

  it('preserva nome original na saida', () => {
    const r = compararCenarios([
      cenario('Meu CDB', 'CDB'),
      cenario('Minha LCI', 'LCI'),
    ]);
    const nomes = r.map((x) => x.nome).sort();
    expect(nomes).toEqual(['Meu CDB', 'Minha LCI']);
  });

  it('expoe o resultado completo de simulacao para cada cenario', () => {
    const r = compararCenarios([cenario('A', 'CDB')]);
    expect(r[0]!.resultado.evolucao).toBeDefined();
    expect(r[0]!.resultado.iof).toBeDefined();
    expect(r[0]!.resultado.impostoRenda).toBeDefined();
  });

  it('posicao do primeiro elemento sempre vale 1', () => {
    const r = compararCenarios([
      cenario('A', 'CDB'),
      cenario('B', 'LCI'),
      cenario('C', 'POUPANCA'),
    ]);
    expect(r[0]!.posicao).toBe(1);
  });

  it('posicoes saltam quando ha empate (tipo 1, 1, 3)', () => {
    const r = compararCenarios([
      cenario('LCI', 'LCI'),
      cenario('LCA', 'LCA'),
      cenario('CDB', 'CDB'),
    ]);
    // LCI e LCA empatam e vencem; CDB fica na posicao 3
    expect(r[0]!.posicao).toBe(1);
    expect(r[1]!.posicao).toBe(1);
    expect(r[2]!.posicao).toBe(3);
  });

  it('mantem todos os cenarios na saida', () => {
    const r = compararCenarios([
      cenario('A', 'CDB'),
      cenario('B', 'LCI'),
      cenario('C', 'LCA'),
      cenario('D', 'POUPANCA'),
    ]);
    expect(r).toHaveLength(4);
  });

  it('valorFinalLiquido decrescente entre posicoes consecutivas distintas', () => {
    const r = compararCenarios([
      cenario('A', 'CDB'),
      cenario('B', 'LCI'),
      cenario('C', 'POUPANCA'),
    ]);
    for (let i = 1; i < r.length; i++) {
      if (r[i]!.posicao !== r[i - 1]!.posicao) {
        expect(r[i - 1]!.valorFinalLiquido).toBeGreaterThan(r[i]!.valorFinalLiquido);
      }
    }
  });

  it('CDB de longo prazo pode vencer LCI de taxa menor', () => {
    const r = compararCenarios([
      {
        nome: 'CDB 1.2% longo',
        entrada: {
          montanteInicial: 1000,
          taxaJurosMensal: 0.012,
          mesesAplicacao: 60,
          tipoProduto: 'CDB',
        },
      },
      {
        nome: 'LCI 0.6% longo',
        entrada: {
          montanteInicial: 1000,
          taxaJurosMensal: 0.006,
          mesesAplicacao: 60,
          tipoProduto: 'LCI',
        },
      },
    ]);
    expect(r[0]!.nome).toBe('CDB 1.2% longo');
  });
});
