# Calculadora de Investimentos

Calculadora de renda fixa construida com React + TypeScript + Vite.
Faz parte do TP de Engenharia de Software, com foco em **testes automatizados como evidencia de manutenibilidade**.

> Autores: Iago da Silva Rodrigues Alves · Vitor Moreira Ramos de Rezende · Pedro Henrique Madeira de O. P.

---

## O que ela faz

- Simula juros compostos com aportes mensais
- Aplica a tabela regressiva de IR da Receita (22,5% / 20% / 17,5% / 15%)
- Mostra valor bruto, IR, valor liquido, total investido e ganho em juros
- Exibe a evolucao mensal completa do saldo

A logica de calculo e 100% pura, isolada em `src/domain/`.
A UI consome `simular()` e nao calcula nada por conta propria.

---

## Como rodar

```bash
npm install
npm run dev          # http://localhost:5173
```

Outros scripts:

| Script                  | O que faz                                          |
| ----------------------- | -------------------------------------------------- |
| `npm run build`         | Build de producao (tsc + Vite)                     |
| `npm run preview`       | Servir o build localmente                          |
| `npm test`              | Roda toda a suite Jest (dominio, hooks, RTL)       |
| `npm run test:watch`    | Jest em modo watch                                 |
| `npm run test:coverage` | Jest + relatorio de cobertura                      |
| `npm run e2e`           | Roda os testes Playwright (Chromium)               |
| `npm run e2e:install`   | Baixa os browsers do Playwright                    |
| `npm run lint`          | ESLint                                             |

---

## Arquitetura

```
src/
├── domain/                 # regras de negocio puras (alvo dos unitarios)
│   ├── jurosCompostos.ts
│   ├── aportes.ts
│   ├── impostoRenda.ts
│   ├── simulacao.ts        # orquestrador: recebe inputs, devolve resultado completo
│   ├── types.ts
│   ├── index.ts            # API publica do dominio
│   └── __tests__/
├── components/             # apresentacao (alvo dos testes de integracao)
│   ├── FormularioInvestimento/
│   ├── CardResultado/
│   └── TabelaEvolucao/
├── hooks/
│   └── useSimulacao.ts     # ponte React <-> dominio
├── utils/
│   └── formatarMoeda.ts
├── App.tsx
└── main.tsx

e2e/                        # Playwright contra o build/dev
```

A UI nao faz aritmetica financeira — toda decisao de calculo passa por `domain/simular()`.

---

## Pir�mide de testes

| Camada           | Ferramenta                       | O que cobre                                |
| ---------------- | -------------------------------- | ------------------------------------------ |
| Unitario         | Jest puro                        | `domain/*` (juros, aportes, IR, orquestrador) |
| Integracao       | Jest + React Testing Library     | Componentes (`Formulario`, `Card`, `Tabela`) e `App` |
| End-to-end       | Playwright (Chromium)            | Fluxos da UI contra o servidor real        |

### Cobertura atual (`npm run test:coverage`)

```
File                               | % Stmts | % Branch | % Funcs | % Lines
-----------------------------------|---------|----------|---------|--------
All files                          |   94.65 |    89.88 |   81.81 |   96.33
 domain                            |   95.31 |    91.42 |   60.00 |   98.03
 components/CardResultado          |  100.00 |   100.00 |  100.00 |  100.00
 components/FormularioInvestimento |   91.48 |    86.36 |  100.00 |   92.30
 components/TabelaEvolucao         |  100.00 |   100.00 |  100.00 |  100.00
 hooks                             |  100.00 |   100.00 |  100.00 |  100.00
```

> A meta do TP para `domain/` e >= 90% — atendida com folga (~98% em linhas).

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
com o codigo.

---

## Acessibilidade

- `label htmlFor` em todos os campos
- `aria-invalid` e `aria-describedby` em campos com erro
- `role="alert"` nas mensagens de erro
- `aria-live="polite"` no card de resultado para anunciar atualizacoes

---

## Stack

- Vite 8 + React 19 + TypeScript 6
- Jest 30 + ts-jest + jsdom
- @testing-library/react + user-event
- Playwright 1.59 (Chromium)
- ESLint 10
