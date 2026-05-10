import type { RankingCenario } from '../../domain';
import { formatarMoeda } from '../../utils/formatarMoeda';

interface Props {
  ranking: RankingCenario[];
}

export function TabelaComparativa({ ranking }: Props) {
  if (ranking.length === 0) return null;

  const vencedorPos = ranking[0]!.posicao;

  return (
    <table className="tabela-comparativa">
      <caption>Comparacao de cenarios</caption>
      <thead>
        <tr>
          <th scope="col">#</th>
          <th scope="col">Cenario</th>
          <th scope="col">Valor liquido</th>
          <th scope="col">IR</th>
          <th scope="col">IOF</th>
        </tr>
      </thead>
      <tbody>
        {ranking.map((c) => {
          const ehVencedor = c.posicao === vencedorPos;
          return (
            <tr
              key={c.nome}
              data-testid={`linha-${c.nome}`}
              aria-label={ehVencedor ? 'vencedor' : undefined}
              className={ehVencedor ? 'vencedor' : ''}
            >
              <td>{c.posicao}</td>
              <td>{c.nome}</td>
              <td>{formatarMoeda(c.valorFinalLiquido)}</td>
              <td>{formatarMoeda(c.resultado.impostoRenda)}</td>
              <td>{formatarMoeda(c.resultado.iof)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
