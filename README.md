# Simulador Estratégico de Políticas de Recomposição

Aplicação web interativa desenvolvida para apoiar a tomada de decisão em políticas educacionais de recomposição de aprendizagem e prevenção à reprovação escolar.

A partir de probabilidades de reprovação estimadas por modelos preditivos, o simulador calcula em tempo real o custo total esperado da rede, o volume de atendimento e os indicadores de desempenho (**Recall** e **Precisão**) para qualquer ponto de corte da política, comparando os resultados com um baseline de seleção aleatória.

> **Acesso online:** `https://imds-br.github.io/Simulador-Custos-Reprovacao-MS/`

---

## Funcionalidades

- **Pontos de Previsão:** alternância entre três momentos do ano letivo (`Estrutural`, `1º Bimestre` e `2º Bimestre`).
- **Critérios de Decisão:**
  - *Custo Mínimo (Ótimo Matemático)*: identifica automaticamente o ponto de corte que minimiza o custo total esperado.
  - *Recall Alvo (Captura)* e *Precisão Alvo (Acerto)*: ajustam o corte conforme a meta operacional definida.
  - *Personalizado*: permite clicar diretamente em qualquer ponto da curva no gráfico para travar a taxa de intervenção e simular diferentes cenários financeiros.
- **Parâmetros Configuráveis:** ajuste de efetividade da intervenção (%), custo anual da intervenção por aluno (R$) e custo de reprovação por aluno (R$).
- **Comparação com Baseline Aleatório:** exibição simultânea da curva do modelo preditivo e da reta de seleção aleatória, com painel lateral dinâmico que calcula a economia gerada pelo modelo em cada ponto.
- **Painel de KPIs:** cartões superiores com valores percentuais e absolutos (`X/Y`) para Volume de Intervenção, Custo Total Esperado, Recall e Precisão.
- **Documentação Integrada:** tooltips explicativas em todos os parâmetros e indicadores, além de modal detalhado de metodologia.

---

## Metodologia de Cálculo

Os estudantes são ordenados do maior para o menor risco previsto de reprovação. Para cada ponto de corte (de 0% a 100% da rede), o custo total esperado é calculado a partir das contagens agregadas de **Verdadeiros Positivos (TP)**, **Falsos Positivos (FP)** e **Falsos Negativos (FN)**:

> **Custo Total** = (TP + FP) × C<sub>intervenção</sub> + FN × C<sub>reprovação</sub> + TP × (1 − Efetividade) × C<sub>reprovação</sub>

- **Volume de Intervenção:** `(TP + FP) / N`
- **Recall (Captura):** `TP / (TP + FN)`
- **Precisão (Acerto):** `TP / (TP + FP)`

Os cálculos operam exclusivamente sobre totais pré-agregados (`src/data/dados_modelos.json`), sem expor dados individuais de estudantes.

---

## Tecnologias Utilizadas

- **Svelte** + **Vite** — interface reativa e build estático
- **Plotly.js** — visualização interativa da curva de otimização
- **GitHub Pages (`gh-pages`)** — hospedagem estática sem necessidade de servidor backend

---

## Estrutura do Projeto

```text
src/
├── assets/                     # Identidade visual e logo do IMDS
├── components/
│   ├── Chart.svelte            # Gráfico Plotly, interpolação e painel lateral de inspeção
│   ├── InfoTooltip.svelte      # Tooltips informativas reutilizáveis
│   ├── KpiCards.svelte         # Cartões superiores com métricas percentuais e absolutas
│   ├── MetodologiaModal.svelte # Janela suspensa com detalhamento metodológico
│   └── Sidebar.svelte          # Painel lateral de seleção de modelo, critérios e custos
├── data/
│   └── dados_modelos.json      # Matrizes pré-computadas (100 pontos por modelo)
├── App.svelte                  # Estado global e orquestração dos componentes
├── calculos.js                 # Motor matemático de custos, métricas e baseline aleatório
└── utils.js                    # Formatadores PT-BR (moeda e percentual)
```

---

## Como Rodar Localmente

Pré-requisito: **Node.js** (versão 18 ou superior).

```bash
# 1. Instale as dependências
npm install

# 2. Inicie o servidor de desenvolvimento
npm run dev
```

A aplicação ficará disponível em `http://localhost:5173`.

---

## Build e Deploy (GitHub Pages)

Para gerar a versão de produção e publicar automaticamente na branch `gh-pages`:

```bash
npm run deploy
```

### Atualização dos Dados dos Modelos

Caso os modelos preditivos sejam reestimados, basta gerar um novo arquivo `dados_modelos.json` com os vetores agregados (`thresholds`, `tps`, `fps`, `fns` e `n_alunos`), substituí-lo em `src/data/dados_modelos.json` e executar `npm run deploy`.
