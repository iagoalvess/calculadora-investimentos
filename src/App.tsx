import { useState } from 'react';
import { FormularioInvestimento } from './components/FormularioInvestimento/FormularioInvestimento';
import { CardResultado } from './components/CardResultado/CardResultado';
import { TabelaEvolucao } from './components/TabelaEvolucao/TabelaEvolucao';
import { SeletorModo, type Modo } from './components/SeletorModo/SeletorModo';
import { TelaComparacao } from './components/TelaComparacao/TelaComparacao';
import { TelaObjetivo } from './components/TelaObjetivo/TelaObjetivo';
import { useSimulacao } from './hooks/useSimulacao';
import type { EntradaSimulacao } from './domain';
import './App.css';

function App() {
  const [modo, setModo] = useState<Modo>('simular');
  const [entrada, setEntrada] = useState<EntradaSimulacao | null>(null);
  const resultado = useSimulacao(entrada);

  return (
    <div className="app">
      <div className="grain" aria-hidden="true" />

      <header className="app-header">
        <div className="logo-mark">
          <span className="logo-arc">↗</span>
          <span className="logo-text">Capitaliza</span>
        </div>
        <span className="header-date">Edicao 01 · {new Date().getFullYear()}</span>
      </header>

      <main className="layout">
        <section className="hero">
          <p className="eyebrow">Calculadora de renda fixa</p>
          <h1 className="hero-title">
            Quanto vale<br />
            <em>seu dinheiro</em><br />
            no longo prazo?
          </h1>
          <p className="hero-lead">
            Simule juros compostos com aportes mensais, deduza imposto de renda
            regressivo e compare cenarios entre produtos — tudo em segundos.
          </p>
        </section>

        <div className="modo-wrapper">
          <SeletorModo modo={modo} onChange={setModo} />
        </div>

        {modo === 'simular' && (
          <>
            <section className="form-panel" aria-labelledby="form-heading">
              <h2 id="form-heading" className="panel-title">
                <span className="num">01</span> Parametros
              </h2>
              <FormularioInvestimento onSubmit={setEntrada} />
            </section>

            <section className="result-panel" aria-labelledby="result-heading">
              <h2 id="result-heading" className="panel-title">
                <span className="num">02</span> Resultado
              </h2>
              <CardResultado resultado={resultado} />
            </section>

            {resultado && resultado.evolucao.length > 0 && (
              <section className="table-panel" aria-labelledby="table-heading">
                <h2 id="table-heading" className="panel-title">
                  <span className="num">03</span> Evolucao mensal
                </h2>
                <TabelaEvolucao evolucao={resultado.evolucao} />
              </section>
            )}
          </>
        )}

        {modo === 'comparar' && (
          <section className="comparar-panel" aria-labelledby="comparar-heading">
            <h2 id="comparar-heading" className="panel-title">
              <span className="num">01</span> Comparar cenarios
            </h2>
            <TelaComparacao />
          </section>
        )}

        {modo === 'objetivo' && (
          <section className="objetivo-panel" aria-labelledby="obj-heading">
            <h2 id="obj-heading" className="panel-title">
              <span className="num">01</span> Objetivo
            </h2>
            <TelaObjetivo />
          </section>
        )}
      </main>

      <footer className="app-footer">
        <span>TP Engenharia de Software · 2026</span>
        <span>Iago · Vitor · Pedro</span>
      </footer>
    </div>
  );
}

export default App;
