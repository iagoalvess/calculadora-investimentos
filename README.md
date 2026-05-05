# Calculadora de Investimentos

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Jest](https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white)](https://jestjs.io/)
[![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)](https://playwright.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

> Trabalho Prático sobre **testes automatizados e manutenibilidade de software a longo prazo**, conduzido sobre uma calculadora de investimentos de renda fixa que serve de aplicação-cobaia para a estratégia de testes em camadas.

---

## Autores

Trabalho desenvolvido em equipe para a disciplina de Engenharia de Software:

- **Iago da Silva Rodrigues Alves**
- **Vitor Moreira Ramos de Rezende**
- **Pedro Henrique Madeira de Oliveira Pereira**

---

## Sobre o Sistema

O foco deste Trabalho Prático é **a estratégia de testes automatizados**, não a calculadora em si. A aplicação foi escolhida deliberadamente como veículo: ela tem **complexidade média**, regras de negócio matemáticas reais (juros compostos, tabela progressiva de IR, aportes mensais) e um fluxo de usuário objetivo, o que a torna grande o suficiente para justificar uma suíte de testes séria, mas pequena o bastante para não ofuscar o objetivo pedagógico.

A calculadora simula investimentos de renda fixa a partir de quatro entradas fornecidas pelo usuário: **montante inicial**, **tempo de aplicação**, **taxa de juros** e **aportes mensais opcionais**. A partir desses dados, o sistema computa e exibe:

- O **valor final bruto** e o **valor final líquido** do investimento
- O **desconto progressivo de Imposto de Renda** aplicado sobre o rendimento
- O **total investido** (montante inicial somado aos aportes)
- O **ganho apenas em juros** ao longo do período
- A **demonstração do efeito dos juros compostos**

### Objetivo Acadêmico

O propósito central do TP é **evidenciar como a escrita e a execução de testes automatizados auxiliam na manutenção de um sistema de software a longo prazo**. Domínios financeiros são particularmente apropriados para essa demonstração: erros silenciosos em cálculos passam despercebidos em validação manual, mas são imediatamente capturados por testes unitários bem escritos. Combinando testes unitários, de integração e End-to-End, demonstramos uma estratégia em camadas que protege tanto a lógica de negócio quanto a experiência do usuário, permitindo que refatorações e novas funcionalidades sejam introduzidas com confiança ao longo do tempo.

---

## Tecnologias

A stack abaixo foi selecionada com base em maturidade, ampla adoção no mercado e adequação ao objetivo pedagógico do trabalho, em especial o suporte de primeira classe a testes automatizados.

| Categoria               | Ferramenta                                    | Justificativa                                                                                                     |
| ----------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Framework Frontend      | [React](https://react.dev/)                   | Biblioteca dominante para construção de interfaces componentizadas, com ecossistema robusto de testes.            |
| Linguagem               | [TypeScript](https://www.typescriptlang.org/) | Tipagem estática que reduz classes inteiras de bugs e melhora a manutenibilidade a longo prazo.                   |
| Build Tool              | [Vite](https://vitejs.dev/)                   | Ferramenta de build moderna, com servidor de desenvolvimento rápido e configuração mínima.                        |
| Testes Unit./Integração | [Jest](https://jestjs.io/)                    | Framework de testes consagrado para JavaScript/TypeScript, ideal para validar lógica de negócio isolada.          |
| Testes End-to-End       | [Playwright](https://playwright.dev/)         | Ferramenta moderna de testes E2E que executa cenários reais em múltiplos navegadores (Chromium, Firefox, WebKit). |
