import { useState, type FormEvent } from 'react';
import type { EntradaSimulacao } from '../../domain';

interface Props {
  onSubmit: (entrada: EntradaSimulacao) => void;
}

interface Estado {
  montanteInicial: string;
  mesesAplicacao: string;
  taxaJurosMensal: string;
  aporteMensal: string;
}

const INICIAL: Estado = {
  montanteInicial: '',
  mesesAplicacao: '',
  taxaJurosMensal: '',
  aporteMensal: '',
};

function parseObrigatorio(
  valor: string,
  rotulo: string,
  { inteiro = false } = {},
): { ok: true; valor: number } | { ok: false; erro: string } {
  if (valor.trim() === '') {
    return { ok: false, erro: `${rotulo} e obrigatorio` };
  }
  const n = Number(valor.replace(',', '.'));
  if (!Number.isFinite(n)) {
    return { ok: false, erro: `${rotulo} deve ser numerico` };
  }
  if (n < 0) {
    return { ok: false, erro: `${rotulo} nao pode ser negativo` };
  }
  if (inteiro && !Number.isInteger(n)) {
    return { ok: false, erro: `${rotulo} deve ser inteiro` };
  }
  return { ok: true, valor: n };
}

function parseOpcional(
  valor: string,
  rotulo: string,
): { ok: true; valor: number } | { ok: false; erro: string } {
  if (valor.trim() === '') return { ok: true, valor: 0 };
  const n = Number(valor.replace(',', '.'));
  if (!Number.isFinite(n)) {
    return { ok: false, erro: `${rotulo} deve ser numerico` };
  }
  if (n < 0) {
    return { ok: false, erro: `${rotulo} nao pode ser negativo` };
  }
  return { ok: true, valor: n };
}

export function FormularioInvestimento({ onSubmit }: Props) {
  const [estado, setEstado] = useState<Estado>(INICIAL);
  const [erros, setErros] = useState<Partial<Record<keyof Estado, string>>>({});

  const atualizar = (campo: keyof Estado) => (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setEstado((prev) => ({ ...prev, [campo]: e.target.value }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const novosErros: Partial<Record<keyof Estado, string>> = {};

    const montante = parseObrigatorio(estado.montanteInicial, 'Montante inicial');
    if (!montante.ok) novosErros.montanteInicial = montante.erro;

    const meses = parseObrigatorio(estado.mesesAplicacao, 'Meses', {
      inteiro: true,
    });
    if (!meses.ok) novosErros.mesesAplicacao = meses.erro;

    const taxa = parseObrigatorio(estado.taxaJurosMensal, 'Taxa de juros');
    if (!taxa.ok) novosErros.taxaJurosMensal = taxa.erro;

    const aporte = parseOpcional(estado.aporteMensal, 'Aporte mensal');
    if (!aporte.ok) novosErros.aporteMensal = aporte.erro;

    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    onSubmit({
      montanteInicial: (montante as { ok: true; valor: number }).valor,
      mesesAplicacao: (meses as { ok: true; valor: number }).valor,
      taxaJurosMensal:
        (taxa as { ok: true; valor: number }).valor / 100,
      aporteMensal: (aporte as { ok: true; valor: number }).valor,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="formulario-investimento">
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
          aria-describedby={erros.montanteInicial ? 'erro-montanteInicial' : undefined}
        />
        {erros.montanteInicial && (
          <span id="erro-montanteInicial" role="alert">
            {erros.montanteInicial}
          </span>
        )}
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
          aria-describedby={erros.mesesAplicacao ? 'erro-mesesAplicacao' : undefined}
        />
        {erros.mesesAplicacao && (
          <span id="erro-mesesAplicacao" role="alert">
            {erros.mesesAplicacao}
          </span>
        )}
      </div>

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
          aria-describedby={erros.taxaJurosMensal ? 'erro-taxaJurosMensal' : undefined}
        />
        {erros.taxaJurosMensal && (
          <span id="erro-taxaJurosMensal" role="alert">
            {erros.taxaJurosMensal}
          </span>
        )}
      </div>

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
          aria-describedby={erros.aporteMensal ? 'erro-aporteMensal' : undefined}
        />
        {erros.aporteMensal && (
          <span id="erro-aporteMensal" role="alert">
            {erros.aporteMensal}
          </span>
        )}
      </div>

      <button type="submit">Simular</button>
    </form>
  );
}
