import { useState } from 'react';
import { FormularioObjetivo } from '../FormularioObjetivo/FormularioObjetivo';
import { TabelaEvolucao } from '../TabelaEvolucao/TabelaEvolucao';
import { useObjetivo } from '../../hooks/useObjetivo';
import { useSimulacao } from '../../hooks/useSimulacao';
import { formatarMoeda } from '../../utils/formatarMoeda';
import type { EntradaObjetivo, EntradaSimulacao } from '../../domain';

export function TelaObjetivo() {
  const [entrada, setEntrada] = useState<EntradaObjetivo | null>(null);
  const objetivo = useObjetivo(entrada);

  const entradaSimulada: EntradaSimulacao | null =
    entrada && objetivo && objetivo.atingeObjetivo
      ? {
          montanteInicial: entrada.montanteInicial,
          mesesAplicacao: entrada.mesesAplicacao,
          taxaJurosMensal: entrada.taxaJurosMensal,
          aporteMensal: objetivo.aporteMensal,
          tipoProduto: entrada.tipoProduto,
          selicAnual: entrada.selicAnual,
          percentualSelic: entrada.percentualSelic,
          tr: entrada.tr,
        }
      : null;
  const simulacao = useSimulacao(entradaSimulada);

  return (
    <div className="tela-objetivo">
      <FormularioObjetivo onSubmit={setEntrada} />

      {objetivo && (
        <div className="resultado-objetivo" aria-live="polite">
          {objetivo.atingeObjetivo ? (
            <>
              <p className="rotulo-objetivo">Aporte mensal necessario</p>
              <p className="valor-objetivo" data-testid="aporteCalculado">
                {formatarMoeda(objetivo.aporteMensal)}
              </p>
              <p className="liquido-estimado">
                Valor liquido estimado:{' '}
                <strong data-testid="liquidoEstimado">
                  {formatarMoeda(objetivo.valorFinalLiquidoEstimado)}
                </strong>
              </p>
              {simulacao && simulacao.evolucao.length > 0 && (
                <TabelaEvolucao evolucao={simulacao.evolucao} />
              )}
            </>
          ) : (
            <p role="alert" className="objetivo-inalcancavel">
              Objetivo inalcancavel com os parametros informados. Considere
              aumentar o prazo, a taxa ou o montante inicial.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
