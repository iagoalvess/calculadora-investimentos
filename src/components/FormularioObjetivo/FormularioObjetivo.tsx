import { useState, type FormEvent } from 'react';
import type { EntradaObjetivo, TipoProduto } from '../../domain';

interface Props {
  onSubmit: (entrada: EntradaObjetivo) => void;
}

const TIPOS: TipoProduto[] = ['CDB', 'LCI', 'LCA', 'POUPANCA', 'TESOURO_SELIC'];

interface Estado {
  objetivoLiquido: string;
  montanteInicial: string;
  mesesAplicacao: string;
  taxaPercentMensal: string;
  tipoProduto: TipoProduto;
  selicAnual: string;
}

const INICIAL: Estado = {
  objetivoLiquido: '',
  montanteInicial: '',
  mesesAplicacao: '',
  taxaPercentMensal: '',
  tipoProduto: 'CDB',
  selicAnual: '11.75',
};

function num(s: string): number {
  return Number(s.replace(',', '.'));
}

export function FormularioObjetivo({ onSubmit }: Props) {
  const [estado, setEstado] = useState<Estado>(INICIAL);
  const [erro, setErro] = useState<string | null>(null);

  const set =
    (campo: keyof Estado) =>
    (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    ) => {
      setEstado((prev) => ({ ...prev, [campo]: e.target.value }));
    };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const objetivo = num(estado.objetivoLiquido);
    const montante = num(estado.montanteInicial);
    const meses = num(estado.mesesAplicacao);
    const taxa = num(estado.taxaPercentMensal) / 100;
    const selic = num(estado.selicAnual) / 100;

    if (
      !Number.isFinite(objetivo) ||
      !Number.isFinite(montante) ||
      !Number.isInteger(meses) ||
      meses <= 0 ||
      objetivo < 0 ||
      montante < 0
    ) {
      setErro('Preencha todos os campos com valores positivos validos');
      return;
    }

    setErro(null);
    onSubmit({
      objetivoLiquido: objetivo,
      montanteInicial: montante,
      taxaJurosMensal: taxa,
      mesesAplicacao: meses,
      tipoProduto: estado.tipoProduto,
      selicAnual: selic,
      percentualSelic: 1,
    });
  };

  return (
    <form onSubmit={handleSubmit} aria-label="formulario-objetivo">
      <div className="campo">
        <label htmlFor="obj-objetivo">Objetivo de valor liquido (R$)</label>
        <input
          id="obj-objetivo"
          type="text"
          inputMode="decimal"
          value={estado.objetivoLiquido}
          onChange={set('objetivoLiquido')}
        />
      </div>

      <div className="campo">
        <label htmlFor="obj-montante">Montante inicial (R$)</label>
        <input
          id="obj-montante"
          type="text"
          inputMode="decimal"
          value={estado.montanteInicial}
          onChange={set('montanteInicial')}
        />
      </div>

      <div className="campo">
        <label htmlFor="obj-meses">Meses</label>
        <input
          id="obj-meses"
          type="text"
          inputMode="numeric"
          value={estado.mesesAplicacao}
          onChange={set('mesesAplicacao')}
        />
      </div>

      <div className="campo">
        <label htmlFor="obj-taxa">Taxa mensal (%)</label>
        <input
          id="obj-taxa"
          type="text"
          inputMode="decimal"
          value={estado.taxaPercentMensal}
          onChange={set('taxaPercentMensal')}
        />
      </div>

      <div className="campo">
        <label htmlFor="obj-tipo">Produto</label>
        <select
          id="obj-tipo"
          value={estado.tipoProduto}
          onChange={set('tipoProduto')}
        >
          {TIPOS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="campo">
        <label htmlFor="obj-selic">Selic anual (%)</label>
        <input
          id="obj-selic"
          type="text"
          inputMode="decimal"
          value={estado.selicAnual}
          onChange={set('selicAnual')}
        />
      </div>

      {erro && <p role="alert">{erro}</p>}

      <button type="submit">Calcular aporte</button>
    </form>
  );
}
