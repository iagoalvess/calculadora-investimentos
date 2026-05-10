import { useState, type FormEvent } from 'react';
import type { EntradaSimulacao, TipoProduto } from '../../domain';

interface Props {
  onSubmit: (entrada: EntradaSimulacao) => void;
}

interface Estado {
  tipoProduto: TipoProduto;
  montanteInicial: string;
  mesesAplicacao: string;
  taxaJurosMensal: string;
  aporteMensal: string;
  selicAnual: string;
  percentualSelic: string;
  tr: string;
}

const INICIAL: Estado = {
  tipoProduto: 'CDB',
  montanteInicial: '',
  mesesAplicacao: '',
  taxaJurosMensal: '',
  aporteMensal: '',
  selicAnual: '',
  percentualSelic: '',
  tr: '',
};

type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: string };

function parseObrigatorio(
  valor: string,
  rotulo: string,
  { inteiro = false } = {},
): Resultado<number> {
  if (valor.trim() === '') return { ok: false, erro: `${rotulo} e obrigatorio` };
  const n = Number(valor.replace(',', '.'));
  if (!Number.isFinite(n)) return { ok: false, erro: `${rotulo} deve ser numerico` };
  if (n < 0) return { ok: false, erro: `${rotulo} nao pode ser negativo` };
  if (inteiro && !Number.isInteger(n)) return { ok: false, erro: `${rotulo} deve ser inteiro` };
  return { ok: true, valor: n };
}

function parseOpcional(valor: string, rotulo: string): Resultado<number> {
  if (valor.trim() === '') return { ok: true, valor: 0 };
  const n = Number(valor.replace(',', '.'));
  if (!Number.isFinite(n)) return { ok: false, erro: `${rotulo} deve ser numerico` };
  if (n < 0) return { ok: false, erro: `${rotulo} nao pode ser negativo` };
  return { ok: true, valor: n };
}

const ROTULOS: Record<TipoProduto, string> = {
  CDB: 'CDB',
  LCI: 'LCI',
  LCA: 'LCA',
  POUPANCA: 'Poupanca',
  TESOURO_SELIC: 'Tesouro Selic',
};

const PRODUTOS_TAXA_MANUAL: TipoProduto[] = ['CDB', 'LCI', 'LCA'];

export function FormularioInvestimento({ onSubmit }: Props) {
  const [estado, setEstado] = useState<Estado>(INICIAL);
  const [erros, setErros] = useState<Partial<Record<keyof Estado, string>>>({});

  const usaTaxaManual = PRODUTOS_TAXA_MANUAL.includes(estado.tipoProduto);
  const usaSelic =
    estado.tipoProduto === 'POUPANCA' ||
    estado.tipoProduto === 'TESOURO_SELIC';
  const usaPercentualSelic = estado.tipoProduto === 'TESOURO_SELIC';
  const usaTR = estado.tipoProduto === 'POUPANCA';

  const atualizar =
    (campo: keyof Estado) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setEstado((prev) => ({ ...prev, [campo]: e.target.value }));
    };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const novosErros: Partial<Record<keyof Estado, string>> = {};

    const montante = parseObrigatorio(estado.montanteInicial, 'Montante inicial');
    if (!montante.ok) novosErros.montanteInicial = montante.erro;

    const meses = parseObrigatorio(estado.mesesAplicacao, 'Meses', { inteiro: true });
    if (!meses.ok) novosErros.mesesAplicacao = meses.erro;

    let taxaValor = 0;
    if (usaTaxaManual) {
      const taxa = parseObrigatorio(estado.taxaJurosMensal, 'Taxa de juros');
      if (!taxa.ok) novosErros.taxaJurosMensal = taxa.erro;
      else taxaValor = taxa.valor / 100;
    }

    let selicValor: number | undefined;
    if (usaSelic) {
      const selic = parseObrigatorio(estado.selicAnual, 'Selic anual');
      if (!selic.ok) novosErros.selicAnual = selic.erro;
      else selicValor = selic.valor / 100;
    }

    let percentualValor: number | undefined;
    if (usaPercentualSelic) {
      const pct = parseObrigatorio(estado.percentualSelic, '% da Selic');
      if (!pct.ok) novosErros.percentualSelic = pct.erro;
      else percentualValor = pct.valor / 100;
    }

    let trValor: number | undefined;
    if (usaTR) {
      const tr = parseOpcional(estado.tr, 'TR');
      if (!tr.ok) novosErros.tr = tr.erro;
      else trValor = tr.valor / 100;
    }

    const aporte = parseOpcional(estado.aporteMensal, 'Aporte mensal');
    if (!aporte.ok) novosErros.aporteMensal = aporte.erro;

    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    onSubmit({
      tipoProduto: estado.tipoProduto,
      montanteInicial: (montante as { ok: true; valor: number }).valor,
      mesesAplicacao: (meses as { ok: true; valor: number }).valor,
      taxaJurosMensal: taxaValor,
      aporteMensal: (aporte as { ok: true; valor: number }).valor,
      selicAnual: selicValor,
      percentualSelic: percentualValor,
      tr: trValor,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="formulario-investimento">
      <div className="campo">
        <label htmlFor="tipoProduto">Produto</label>
        <select
          id="tipoProduto"
          name="tipoProduto"
          value={estado.tipoProduto}
          onChange={atualizar('tipoProduto')}
        >
          {(Object.keys(ROTULOS) as TipoProduto[]).map((tipo) => (
            <option key={tipo} value={tipo}>
              {ROTULOS[tipo]}
            </option>
          ))}
        </select>
      </div>

      <div className="campo">
        <label htmlFor="montanteInicial">Montante inicial (R$)</label>
        <input
          id="montanteInicial"
          name="montanteInicial"
          type="text"
          inputMode="decimal"
          value={estado.montanteInicial}
          onChange={atualizar('montanteInicial')}
          aria-invalid={Boolean(erros.montanteInicial)}
        />
        {erros.montanteInicial && <span role="alert">{erros.montanteInicial}</span>}
      </div>

      <div className="campo">
        <label htmlFor="mesesAplicacao">Meses de aplicacao</label>
        <input
          id="mesesAplicacao"
          name="mesesAplicacao"
          type="text"
          inputMode="numeric"
          value={estado.mesesAplicacao}
          onChange={atualizar('mesesAplicacao')}
          aria-invalid={Boolean(erros.mesesAplicacao)}
        />
        {erros.mesesAplicacao && <span role="alert">{erros.mesesAplicacao}</span>}
      </div>

      {usaTaxaManual && (
        <div className="campo">
          <label htmlFor="taxaJurosMensal">Taxa de juros mensal (%)</label>
          <input
            id="taxaJurosMensal"
            name="taxaJurosMensal"
            type="text"
            inputMode="decimal"
            value={estado.taxaJurosMensal}
            onChange={atualizar('taxaJurosMensal')}
            aria-invalid={Boolean(erros.taxaJurosMensal)}
          />
          {erros.taxaJurosMensal && <span role="alert">{erros.taxaJurosMensal}</span>}
        </div>
      )}

      {usaSelic && (
        <div className="campo">
          <label htmlFor="selicAnual">Selic anual (%)</label>
          <input
            id="selicAnual"
            name="selicAnual"
            type="text"
            inputMode="decimal"
            value={estado.selicAnual}
            onChange={atualizar('selicAnual')}
            aria-invalid={Boolean(erros.selicAnual)}
          />
          {erros.selicAnual && <span role="alert">{erros.selicAnual}</span>}
        </div>
      )}

      {usaPercentualSelic && (
        <div className="campo">
          <label htmlFor="percentualSelic">% da Selic</label>
          <input
            id="percentualSelic"
            name="percentualSelic"
            type="text"
            inputMode="decimal"
            value={estado.percentualSelic}
            onChange={atualizar('percentualSelic')}
            aria-invalid={Boolean(erros.percentualSelic)}
          />
          {erros.percentualSelic && <span role="alert">{erros.percentualSelic}</span>}
        </div>
      )}

      {usaTR && (
        <div className="campo">
          <label htmlFor="tr">TR mensal (%, opcional)</label>
          <input
            id="tr"
            name="tr"
            type="text"
            inputMode="decimal"
            value={estado.tr}
            onChange={atualizar('tr')}
            aria-invalid={Boolean(erros.tr)}
          />
          {erros.tr && <span role="alert">{erros.tr}</span>}
        </div>
      )}

      <div className="campo">
        <label htmlFor="aporteMensal">Aporte mensal (R$, opcional)</label>
        <input
          id="aporteMensal"
          name="aporteMensal"
          type="text"
          inputMode="decimal"
          value={estado.aporteMensal}
          onChange={atualizar('aporteMensal')}
          aria-invalid={Boolean(erros.aporteMensal)}
        />
        {erros.aporteMensal && <span role="alert">{erros.aporteMensal}</span>}
      </div>

      <button type="submit">Simular</button>
    </form>
  );
}
