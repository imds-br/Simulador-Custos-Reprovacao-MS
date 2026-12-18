<script>
    import Sidebar from './components/Sidebar.svelte';
    import KpiCards from './components/KpiCards.svelte';
    import Chart from './components/Chart.svelte';
    import MetodologiaModal from './components/MetodologiaModal.svelte';
    import dadosModelos from './data/dados_modelos.json';
    import { calcularMetricas, encontrarPontoEscolhido } from './calculos.js';

    let mostrarMetodologia = false;

    let modelo = "Estrutural";
    let criterio = "Custo Mínimo (Ótimo Matemático)";
    let valor_alvo = 80.0;
    let efetividade = 50.0;
    let c_tutoria = 1500.0;
    let c_repeticao = 26000.0;

    let resultados = null;
    let taxa_manual = null;

    $: {
        let dependencias = [modelo, criterio, valor_alvo, efetividade, c_tutoria, c_repeticao];
        atualizarDados();
    }

    function handlePontoClick(event) {
        taxa_manual = event.detail.taxa;
        criterio = "Personalizado";
        
        const nAlunos = resultados.metricas.n_alunos;
        const totalPositivos = resultados.metricas.total_positivos;
        const nTratados = Math.round((event.detail.taxa / 100) * nAlunos);
        const tps = Math.round((event.detail.recall / 100) * totalPositivos);

        resultados = {
            ...resultados,
            ponto: {
                taxa_escolhida: event.detail.taxa,
                n_tratados_escolhidos: nTratados,
                tps_escolhidos: tps,
                n_alunos: nAlunos,
                total_positivos: totalPositivos,
                custo_escolhido: event.detail.custo,
                recall_escolhido: event.detail.recall,
                precisao_escolhida: event.detail.precisao
            }
        };
    }

    function atualizarDados() {
        const criterioCalc = criterio === "Personalizado"
            ? "Custo Mínimo (Ótimo Matemático)"
            : criterio;

        const metricas = calcularMetricas(
            dadosModelos[modelo],
            c_tutoria,
            c_repeticao,
            efetividade
        );

        let ponto = encontrarPontoEscolhido(metricas, criterioCalc, valor_alvo);

        if (criterio === "Personalizado") {
            if (taxa_manual === null) taxa_manual = ponto.taxa_escolhida;

            const diffs = metricas.taxa_tratados.map(x => Math.abs(x - taxa_manual));
            const idx = diffs.indexOf(Math.min(...diffs));

            ponto = {
                taxa_escolhida: metricas.taxa_tratados[idx],
                n_tratados_escolhidos: metricas.n_tratados[idx],
                tps_escolhidos: metricas.tps[idx],
                n_alunos: metricas.n_alunos,
                total_positivos: metricas.total_positivos,
                custo_escolhido: metricas.custos_totais[idx],
                recall_escolhido: metricas.recalls[idx],
                precisao_escolhida: metricas.precisions[idx],
                limiar_escolhido: metricas.thresholds[idx]
            };
        }

        resultados = { metricas, ponto };
    }
</script>

<main class="container">
    <Sidebar bind:modelo bind:criterio bind:valor_alvo bind:efetividade bind:c_tutoria bind:c_repeticao />

    <section class="content">
        <div class="header-bar">
            <h1 class="page-title">Simulador de Custos de Reprovação - Ensino Médio da SED/MS, 2025</h1>
            <button
                type="button"
                class="metodologia-btn"
                on:click={() => (mostrarMetodologia = true)}
            >
                <span class="btn-icon">i</span>
                Metodologia
            </button>
        </div>

        {#if resultados}
            <KpiCards ponto={resultados.ponto} />
            <Chart {resultados} {criterio} on:clickPonto={handlePontoClick} />
        {:else}
            <div class="loading"><p>Conectando ao motor de cálculo...</p></div>
        {/if}
    </section>

    <MetodologiaModal bind:aberto={mostrarMetodologia} />
</main>

<style>
    :root {
        --imds-dark-blue: #1E325C;
        --imds-blue: #0084B5;
        --imds-green: #5E9333;
        --imds-yellow: #F7A600;
        --imds-orange: #EF7D00;
        --imds-red: #D03642;
        --imds-purple: #8968AA;
        --bg-color: #f0f4f8;
    }

    :global(body) { font-family: 'Segoe UI', Roboto, sans-serif; margin: 0; background: var(--bg-color); overflow: hidden; }
    
    .container { display: flex; height: 100vh; width: 100vw; }
    
    .content { 
        flex: 1; 
        padding: 20px 30px; 
        display: flex; 
        flex-direction: column; /* Empilha título, kpi e gráfico */
        height: 100vh;
        box-sizing: border-box;
    }

    .page-title { 
        margin: 0 0 15px 0; 
        color: var(--imds-dark-blue); 
        font-size: 1.4rem; 
        flex-shrink: 0; /* Impede o título de encolher */
    }

    .loading { text-align: center; color: var(--imds-blue); font-weight: bold; margin-top: 50px; font-size: 1.2rem; }

    .header-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 12px;
        flex-shrink: 0;
    }

    .header-bar .page-title {
        margin: 0;
    }

    .metodologia-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        background-color: #ffffff;
        color: var(--imds-dark-blue);
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        padding: 7px 14px;
        font-size: 0.85rem;
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
        transition: all 0.15s ease;
        white-space: nowrap;
    }

    .metodologia-btn:hover {
        border-color: var(--imds-blue);
        color: var(--imds-blue);
        background-color: #f8fafc;
    }

    .btn-icon {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background-color: var(--imds-blue);
        color: #ffffff;
        font-size: 0.72rem;
        font-weight: 800;
        display: inline-flex;
        align-items: center;
        justify-content: center;
    }
</style>