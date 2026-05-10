import type { ResultadoSimulacao } from '../../domain';
import { formatarMoeda } from '../../utils/formatarMoeda';

interface Props {
  resultado: ResultadoSimulacao | null;
}

export function CardResultado({ resultado }: Props) {
  if (resultado === null) {
    return (
      <div className="card-resultado vazio" aria-live="polite">
        <p>Preencha os campos e clique em Simular para ver os resultados.</p>
      </div>
    );
  }

  return (
    <div className="card-resultado" aria-live="polite">
      <h2>Resultado</h2>
      <dl>
        <div>
          <dt>Valor final bruto</dt>
          <dd data-testid="valorFinalBruto">
            {formatarMoeda(resultado.valorFinalBruto)}
          </dd>
        </div>
        <div>
          <dt>IOF</dt>
          <dd data-testid="iof">{formatarMoeda(resultado.iof)}</dd>
        </div>
        <div>
          <dt>Imposto de renda</dt>
          <dd data-testid="impostoRenda">
            {formatarMoeda(resultado.impostoRenda)}
          </dd>
        </div>
        <div>
          <dt>Valor final liquido</dt>
          <dd data-testid="valorFinalLiquido">
            {formatarMoeda(resultado.valorFinalLiquido)}
          </dd>
        </div>
        <div>
          <dt>Total investido</dt>
          <dd data-testid="totalInvestido">
            {formatarMoeda(resultado.totalInvestido)}
          </dd>
        </div>
        <div>
          <dt>Ganho em juros</dt>
          <dd data-testid="ganhoJuros">{formatarMoeda(resultado.ganhoJuros)}</dd>
        </div>
      </dl>
    </div>
  );
}
