export type Modo = 'simular' | 'comparar' | 'objetivo';

interface Props {
  modo: Modo;
  onChange: (modo: Modo) => void;
}

const ROTULOS: Record<Modo, string> = {
  simular: 'Simular',
  comparar: 'Comparar',
  objetivo: 'Objetivo',
};

export function SeletorModo({ modo, onChange }: Props) {
  return (
    <div className="seletor-modo" role="tablist" aria-label="modo">
      {(Object.keys(ROTULOS) as Modo[]).map((m) => (
        <button
          key={m}
          type="button"
          role="tab"
          aria-selected={modo === m}
          className={modo === m ? 'modo-ativo' : ''}
          onClick={() => onChange(m)}
        >
          {ROTULOS[m]}
        </button>
      ))}
    </div>
  );
}
