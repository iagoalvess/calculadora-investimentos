# Calculadora de Investimentos

[![CI](https://github.com/iagoalvess/calculadora-investimentos/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/iagoalvess/calculadora-investimentos/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/iagoalvess/calculadora-investimentos/branch/main/graph/badge.svg)](https://codecov.io/gh/iagoalvess/calculadora-investimentos)

Calculadora de renda fixa construida com React + TypeScript + Vite.
Faz parte do TP de Engenharia de Software, com foco em **testes automatizados como evidencia de manutenibilidade**.

> Autores: Iago da Silva Rodrigues Alves · Vitor Moreira Ramos de Rezende · Pedro Henrique Madeira de O. P.

---

## O que ela faz

Tres modos de uso:

- **Simular** — juros compostos com aportes mensais, IR regressivo e IOF dos primeiros 30 dias para 5 produtos diferentes (CDB, LCI, LCA, Poupanca, Tesouro Selic).
- **Comparar** — ate 4 cenarios lado a lado, com ranking automatico pelo valor liquido.
- **Objetivo** — informa um valor liquido alvo e a calculadora descobre o aporte mensal minimo (bisseccao numerica).

A logica de calculo e 100% pura, isolada em `src/domain/`.
A UI consome o dominio via hooks e nao calcula nada por conta propria.

---

## Como rodar

```bash
npm install
npm run dev          # http://localhost:5173
```

| Script                  | O que faz                                          |
| ----------------------- | -------------------------------------------------- |
| `npm run build`         | Build de producao (tsc + Vite)                     |
| `npm run preview`       | Servir o build localmente                          |
| `npm test`              | Roda toda a suite Jest (dominio, hooks, RTL)       |
| `npm run test:watch`    | Jest em modo watch                                 |
| `npm run test:coverage` | Jest + relatorio de cobertura                      |
| `npm run e2e`           | Roda os testes Playwright (Chromium)               |
| `npm run e2e:install`   | Baixa os browsers do Playwright                    |
| `npm run mutation`      | Roda Stryker (mutation testing) sobre o dominio    |
| `npm run lint`          | ESLint                                             |

---

## Arquitetura

```
src/
├── domain/                       # regras de negocio puras
│   ├── jurosCompostos.ts
│   ├── aportes.ts
│   ├── impostoRenda.ts
│   ├── iof.ts
│   ├── simulacao.ts              # orquestrador principal
│   ├── objetivo.ts               # solver de aporte por bisseccao
│   ├── comparador.ts             # ranking estavel de cenarios
│   ├── produtos/                 # CDB, LCI, LCA, POUPANCA, TESOURO_SELIC
│   ├── types.ts
│   ├── index.ts                  # API publica do dominio
│   └── __tests__/
│       └── propriedades/         # testes de propriedade (fast-check)
│
├── components/
│   ├── FormularioInvestimento/   # form do modo Simular
│   ├── CardResultado/
│   ├── TabelaEvolucao/
│   ├── SeletorModo/              # tabs Simular / Comparar / Objetivo
│   ├── TelaComparacao/           # + TabelaComparativa
│   └── TelaObjetivo/             # + FormularioObjetivo
│
├── hooks/
│   ├── useSimulacao.ts
│   └── useObjetivo.ts
│
├── utils/formatarMoeda.ts
├── App.tsx
└── main.tsx

e2e/                              # Playwright contra o dev server
└── *.spec.ts                     # fluxo-feliz, validacoes, produtos, comparacao, objetivo
```

A UI nao faz aritmetica financeira — toda decisao de calculo passa por `domain/simular()` ou `domain/calcularAporteParaObjetivo()`.

---

## Pir�mide de testes

| Camada               | Ferramenta                       | Cobre                                   |
| -------------------- | -------------------------------- | --------------------------------------- |
| Unitario             | Jest puro                        | `domain/*` (juros, aportes, IR, IOF, orquestrador, objetivo, comparador, produtos) |
| Propriedades         | Jest + fast-check                | invariantes do dominio sob entradas aleatorias |
| Integracao           | Jest + React Testing Library     | Componentes (`Formulario`, `Card`, `Tabela`, `TelaComparacao`, `TelaObjetivo`) e `App` |
| End-to-end           | Playwright (Chromium)            | Fluxos da UI nos tres modos contra o servidor real |
| Mutation testing     | Stryker                          | Qualidade da suite — mede se os testes detectam regressoes |

### Suite atual

- **205 testes Jest verdes** (unitario + propriedades + integracao)
- **12 testes Playwright verdes**
- **Cobertura global**: ~94,7% statements / ~91,2% branches / ~96% lines
- **Cobertura do dominio**: 100% statements / branches / functions / lines (exceto 1 branch defensivo)
- **Mutation score do dominio (Stryker)**: **86,13%** (acima da meta de 85%)

### Property-based testing

Pasta `src/domain/__tests__/propriedades/`. Em vez de casos pontuais, geradores produzem dezenas de entradas aleatorias e asseveram um invariante para todas. Capturam classes de bugs (overflow, off-by-one, suposicoes escondidas) que casos manuais nao pegam.

Propriedades verificadas (10+):

- `simular(...)`: `valorFinalBruto ≈ totalInvestido + ganhoJuros`
- `simular(...)`: `valorFinalLiquido ≤ valorFinalBruto` para qualquer entrada
- `LCI` e `LCA`: `impostoRenda === 0` e `iof === 0` para qualquer entrada
- `CDB` com prazo > 30 dias: `iof === 0`
- `simular().valorFinalLiquido` monotonico em `aporteMensal`
- `aliquotaIOF` sempre em [0, 0.96]; `IOF` nunca excede 96% do rendimento
- `IR` sempre em [0, 0.225 × max(rendimento, 0)]
- `compararCenarios` invariante a permutacao de entrada
- adicionar cenario pior nao muda posicoes existentes
- round-trip do solver de objetivo

### Mutation testing

Stryker introduz mutacoes sintaticas no codigo (troca `+` por `-`, inverte condicoes, remove instrucoes, etc.) e checa se algum teste falha. **Mutation score** = % de mutantes detectados.

Por que isso importa alem de cobertura: **cobertura alta sozinha nao significa que os testes detectam regressoes**. Um teste pode executar uma linha sem assertar nada relevante. Mutation testing forca a suite a ser sensivel — se um teste passa apos voce inverter um operador, o teste e fraco.

```bash
npm run mutation
```

Relatorio HTML em `reports/mutation/index.html`. Score atual:

```
File               | % Mutation score
-------------------|------------------
All files          | 86.13
 produtos          | 91.67
 simulacao.ts      | 100.00
 iof.ts            | 92.00
 impostoRenda.ts   | 89.29
 aportes.ts        | 85.00
 jurosCompostos.ts | 84.38
 comparador.ts     | 83.33
 objetivo.ts       | 75.51 (bisseccao tem mutantes resistentes)
```

Durante esta iteracao, a primeira execucao deu 75,9% — varios mutantes sobreviveram em `aportes.ts`, `tesouroSelic.ts` e `objetivo.ts`. Foram **adicionados ~30 testes** com asserts mais rigorosos (precisao de centavos, valores exatos no primeiro mes, mensagens de erro, monotonicidade) ate o score chegar a 86%. Cada novo teste foi adicionado para matar um mutante especifico que sobreviveu.

---

## CI/CD

Pipeline em `.github/workflows/ci.yml`, disparado em `push` e `pull_request` na `main`.

### Job `test` (lint + tipos + unitarios/integracao + build)

1. `npm ci` — instalacao reproducivel
2. `npm run lint` — ESLint
3. `npx tsc -b` — type-check estrito
4. `npm run test:coverage` — Jest com cobertura (gera `coverage/lcov.info`)
5. **Upload para Codecov** via `codecov/codecov-action@v5`
6. Upload de `coverage/` como artefato (retencao 14 dias)
7. `npm run build` — build de producao

### Job `e2e` (depende do `test`)

8. Instala Chromium do Playwright (`--with-deps`)
9. `npm run e2e` — Playwright contra o servidor de dev levantado pelo proprio config
10. Upload de `playwright-report/` como artefato

### Gates de cobertura (Codecov)

Configurados em `codecov.yml`:

| Gate         | Alvo | Threshold | Efeito                                                         |
| ------------ | ---- | --------- | -------------------------------------------------------------- |
| `project`    | 90%  | 1%        | Falha se a cobertura global cair > 1% em relacao a base        |
| `patch`      | 80%  | 0%        | Falha se as linhas adicionadas no PR forem cobertas em < 80%   |

O alvo de 90% acompanha a Etapa 2 do TP (a Etapa 1 pedia >= 70%).

> **Setup do Codecov (uma vez)**: instalar o app Codecov no repo no GitHub. Para repo publico nao e preciso token; para repo privado, criar `CODECOV_TOKEN` em *Settings > Secrets and variables > Actions*. O `fail_ci_if_error: false` no workflow garante que o CI nao quebra enquanto o app nao estiver instalado — o badge fica cinza ate o primeiro upload bem sucedido.

---

## Convencao de commits

Formato: `<tipo>: <descricao curta>`

- `feat:` nova funcionalidade (dominio ou UI)
- `test:` testes adicionados ou ajustados
- `chore:` setup, configuracao, dependencias
- `refactor:` mudanca sem mudar comportamento
- `docs:` documentacao
- `fix:` correcao de bug

Sempre que possivel, **feature + teste vao no mesmo commit** — esse e o
artefato que evidencia o argumento pedagogico do TP: o teste nasce junto
com o codigo. O historico de commits (24 iteracoes) e o relatorio do
Stryker juntos demonstram que cada regra de negocio foi escrita ao lado
do seu teste E que esse teste, individualmente, e capaz de detectar uma
regressao.

---

## Acessibilidade

- `label htmlFor` em todos os campos
- `aria-invalid` e `aria-describedby` em campos com erro
- `role="alert"` nas mensagens de erro
- `aria-live="polite"` no card de resultado para anunciar atualizacoes
- `role="tablist"` / `role="tab"` no seletor de modo
- `aria-label="vencedor"` no(s) cenario(s) campea(o) da comparacao

---

## Stack

- Vite 8 + React 19 + TypeScript 6
- Jest 30 + ts-jest + jsdom
- @testing-library/react + user-event
- Playwright 1.59 (Chromium)
- fast-check 4 (property-based testing)
- @stryker-mutator/core 9 (mutation testing)
- ESLint 10
