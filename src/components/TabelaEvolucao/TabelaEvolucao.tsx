import type { PontoEvolucao } from '../../domain';
import { formatarMoeda } from '../../utils/formatarMoeda';

interface Props {
  evolucao: PontoEvolucao[];
}

export function TabelaEvolucao({ evolucao }: Props) {
  if (evolucao.length === 0) {
    return null;
  }

  return (
    <table className="tabela-evolucao">
      <caption>Evolucao mensal do investimento</caption>
      <thead>
        <tr>
          <th scope="col">Mes</th>
          <th scope="col">Saldo acumulado</th>
          <th scope="col">Juros do mes</th>
          <th scope="col">Juros acumulados</th>
        </tr>
      </thead>
      <tbody>
        {evolucao.map((ponto, idx) => {
          const anterior = idx === 0 ? null : evolucao[idx - 1];
          const jurosDoMes =
            anterior === null
              ? ponto.jurosAcumulados
              : ponto.jurosAcumulados - anterior.jurosAcumulados;
          return (
            <tr key={ponto.mes} data-testid={`linha-mes-${ponto.mes}`}>
              <td>{ponto.mes}</td>
              <td>{formatarMoeda(ponto.saldoAcumulado)}</td>
              <td>{formatarMoeda(jurosDoMes)}</td>
              <td>{formatarMoeda(ponto.jurosAcumulados)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
