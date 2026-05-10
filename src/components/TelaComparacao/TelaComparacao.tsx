import { useMemo, useState, type FormEvent } from 'react';
import {
  compararCenarios,
  type CenarioEntrada,
  type TipoProduto,
} from '../../domain';
import { TabelaComparativa } from '../TabelaComparativa/TabelaComparativa';

interface CenarioForm {
  id: number;
  nome: string;
  tipoProduto: TipoProduto;
  taxaPercentMensal: string;
}

const TIPOS: TipoProduto[] = ['CDB', 'LCI', 'LCA', 'POUPANCA', 'TESOURO_SELIC'];
const MAX_CENARIOS = 4;

export function TelaComparacao() {
  const [montante, setMontante] = useState('5000');
  const [meses, setMeses] = useState('12');
  const [selic, setSelic] = useState('11.75');
  const [proximoId, setProximoId] = useState(2);
  const [cenarios, setCenarios] = useState<CenarioForm[]>([
    { id: 0, nome: 'CDB 100%', tipoProduto: 'CDB', taxaPercentMensal: '1' },
    { id: 1, nome: 'LCI 95%', tipoProduto: 'LCI', taxaPercentMensal: '0.95' },
  ]);
  const [erro, setErro] = useState<string | null>(null);
  const [executou, setExecutou] = useState(false);

  const adicionar = () => {
    if (cenarios.length >= MAX_CENARIOS) {
      setErro(`Limite de ${MAX_CENARIOS} cenarios atingido`);
      return;
    }
    setCenarios((prev) => [
      ...prev,
      {
        id: proximoId,
        nome: `Cenario ${prev.length + 1}`,
        tipoProduto: 'CDB',
        taxaPercentMensal: '1',
      },
    ]);
    setProximoId((p) => p + 1);
    setErro(null);
  };

  const remover = (id: number) => {
    setCenarios((prev) => prev.filter((c) => c.id !== id));
    setErro(null);
  };

  const atualizar = <K extends keyof CenarioForm>(
    id: number,
    campo: K,
    valor: CenarioForm[K],
  ) => {
    setCenarios((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [campo]: valor } : c)),
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setExecutou(true);
  };

  const ranking = useMemo(() => {
    if (!executou) return [];
    const montanteN = Number(montante.replace(',', '.'));
    const mesesN = Number(meses);
    const selicN = Number(selic.replace(',', '.')) / 100;
    if (!Number.isFinite(montanteN) || !Number.isInteger(mesesN)) return [];

    const inputs: CenarioEntrada[] = cenarios.map((c) => ({
      nome: c.nome,
      entrada: {
        montanteInicial: montanteN,
        mesesAplicacao: mesesN,
        taxaJurosMensal: Number(c.taxaPercentMensal.replace(',', '.')) / 100,
        tipoProduto: c.tipoProduto,
        selicAnual: selicN,
        percentualSelic: 1,
      },
    }));
    return compararCenarios(inputs);
  }, [executou, montante, meses, selic, cenarios]);

  return (
    <div className="tela-comparacao">
      <form onSubmit={handleSubmit} aria-label="form-comparacao">
        <div className="parametros-comuns">
          <div className="campo">
            <label htmlFor="cmp-montante">Montante inicial (R$)</label>
            <input
              id="cmp-montante"
              type="text"
              inputMode="decimal"
              value={montante}
              onChange={(e) => setMontante(e.target.value)}
            />
          </div>
          <div className="campo">
            <label htmlFor="cmp-meses">Meses</label>
            <input
              id="cmp-meses"
              type="text"
              inputMode="numeric"
              value={meses}
              onChange={(e) => setMeses(e.target.value)}
            />
          </div>
          <div className="campo">
            <label htmlFor="cmp-selic">Selic anual (%)</label>
            <input
              id="cmp-selic"
              type="text"
              inputMode="decimal"
              value={selic}
              onChange={(e) => setSelic(e.target.value)}
            />
          </div>
        </div>

        <ul className="lista-cenarios">
          {cenarios.map((c) => (
            <li key={c.id} className="cenario-item">
              <div className="campo">
                <label htmlFor={`nome-${c.id}`}>Nome</label>
                <input
                  id={`nome-${c.id}`}
                  type="text"
                  value={c.nome}
                  onChange={(e) => atualizar(c.id, 'nome', e.target.value)}
                />
              </div>
              <div className="campo">
                <label htmlFor={`tipo-${c.id}`}>Produto</label>
                <select
                  id={`tipo-${c.id}`}
                  value={c.tipoProduto}
                  onChange={(e) =>
                    atualizar(c.id, 'tipoProduto', e.target.value as TipoProduto)
                  }
                >
                  {TIPOS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="campo">
                <label htmlFor={`taxa-${c.id}`}>Taxa mensal (%)</label>
                <input
                  id={`taxa-${c.id}`}
                  type="text"
                  inputMode="decimal"
                  value={c.taxaPercentMensal}
                  onChange={(e) =>
                    atualizar(c.id, 'taxaPercentMensal', e.target.value)
                  }
                />
              </div>
              <button
                type="button"
                className="btn-remover"
                onClick={() => remover(c.id)}
                aria-label={`remover ${c.nome}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>

        <div className="acoes">
          <button
            type="button"
            onClick={adicionar}
            disabled={cenarios.length >= MAX_CENARIOS}
          >
            + Adicionar cenario
          </button>
          <button type="submit">Comparar</button>
        </div>

        {erro && <p role="alert">{erro}</p>}
      </form>

      {ranking.length > 0 && <TabelaComparativa ranking={ranking} />}
    </div>
  );
}
