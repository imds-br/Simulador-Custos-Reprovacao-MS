<script>
    import { createEventDispatcher, tick } from 'svelte';
    import Plotly from 'plotly.js-dist-min';
    import { formatarMoeda, formatarPercentual } from '../utils.js';

    export let resultados;
    export let criterio;

    const dispatch = createEventDispatcher();

    const cores = {
        dark_blue: '#1E325C',
        blue: '#0084B5',
        orange: '#EF7D00',
        green: '#5E9333'
    };

    let hoverInfo = null;

    $: if (resultados) {
        atualizarGrafico();
    }

    async function atualizarGrafico() {
        await tick();

        const metricas = resultados.metricas;

        function tratarDados(x, y, yRand, rec, prec) {
            let pontos = x.map((val, i) => ({
                x: val, y: y[i], yRand: yRand[i], rec: rec[i], prec: prec[i]
            }));
            pontos.sort((a, b) => a.x - b.x);

            let xS = [], yS = [], yRandS = [], recS = [], precS = [];
            for (let i = 0; i < pontos.length - 1; i++) {
                let p1 = pontos[i], p2 = pontos[i + 1];
                xS.push(p1.x); yS.push(p1.y); yRandS.push(p1.yRand); recS.push(p1.rec); precS.push(p1.prec);

                let gap = p2.x - p1.x;
                if (gap > 0.5) {
                    let passos = Math.floor(gap / 0.5);
                    for (let j = 1; j <= passos; j++) {
                        let fracao = j / (passos + 1);
                        xS.push(p1.x + fracao * gap);
                        yS.push(p1.y + fracao * (p2.y - p1.y));
                        yRandS.push(p1.yRand + fracao * (p2.yRand - p1.yRand));
                        recS.push(p1.rec + fracao * (p2.rec - p1.rec));
                        precS.push(p1.prec + fracao * (p2.prec - p1.prec));
                    }
                }
            }
            let ultimo = pontos[pontos.length - 1];
            xS.push(ultimo.x); yS.push(ultimo.y); yRandS.push(ultimo.yRand); recS.push(ultimo.rec); precS.push(ultimo.prec);

            return { xS, yS, yRandS, recS, precS };
        }

        const dadosTratados = tratarDados(
            metricas.taxa_tratados,
            metricas.custos_totais,
            metricas.custos_aleatorios,
            metricas.recalls,
            metricas.precisions
        );

        const todosY = [...dadosTratados.yS, ...dadosTratados.yRandS];
        const yMin = Math.min(...todosY);
        const yMax = Math.max(...todosY);
        const yFolga = (yMax - yMin) * 0.05;

        const customData = dadosTratados.xS.map((_, i) => [
            dadosTratados.recS[i], dadosTratados.precS[i]
        ]);

        const taxaBase = metricas.n_alunos > 0
            ? (metricas.total_positivos / metricas.n_alunos) * 100
            : 0;

        const customDataAleatorio = dadosTratados.xS.map((x) => [
            x,
            x > 0 ? taxaBase : 0
        ]);

        const trace = {
            x: dadosTratados.xS,
            y: dadosTratados.yS,
            mode: 'lines',
            name: 'Modelo Preditivo',
            line: { color: cores.blue, width: 4 },
            customdata: customData,
            hoverinfo: 'none'
        };

        const traceAleatorio = {
            x: dadosTratados.xS,
            y: dadosTratados.yRandS,
            mode: 'lines',
            name: 'Aleatório (Baseline)',
            line: { color: '#94a3b8', width: 2.5, dash: 'dash' },
            customdata: customDataAleatorio,
            hoverinfo: 'none'
        };

        const ponto = {
            x: [resultados.ponto.taxa_escolhida],
            y: [resultados.ponto.custo_escolhido],
            mode: 'markers',
            name: 'Ponto de Decisão',
            marker: { color: cores.orange, size: 14, line: { color: 'white', width: 2 } },
            hoverinfo: 'skip'
        };

        const layout = {
            title: { text: `Otimização: ${criterio}`, font: { size: 16, color: cores.dark_blue } },
            hovermode: 'x',
            hoverdistance: -1,
            separators: ',.',

            xaxis: {
                title: { text: '% da Rede Selecionada', font: { color: cores.dark_blue, size: 13 }, standoff: 15 },
                gridcolor: '#eee', ticks: 'outside', ticklen: 10, tickcolor: 'transparent', automargin: true,
                range: [-3, 103], showspikes: true, spikethickness: 1, spikedash: 'dot', spikecolor: '#999', spikemode: 'across'
            },
            yaxis: {
                gridcolor: '#eee', ticks: 'outside', ticklen: 10, tickcolor: 'transparent',
                range: [yMin - yFolga, yMax + yFolga]
            },
            annotations: [{
                text: 'Custo Total Esperado (R$)', font: { color: cores.dark_blue, size: 13 },
                x: 0, y: 0.5, xref: 'paper', yref: 'paper', textangle: -90, xshift: -75, showarrow: false
            }],
            margin: { t: 40, l: 90, r: 250, b: 50 },
            legend: { x: 1.02, y: 1, xanchor: 'left', yanchor: 'top' }
        };

        Plotly.react('graficoDiv', [trace, traceAleatorio, ponto], layout, { responsive: true, displayModeBar: false });

        const div = document.getElementById('graficoDiv');

        div.removeAllListeners('plotly_click');
        div.on('plotly_click', (data) => {
            const pt = data.points.find(p => p.curveNumber === 0);
            if (pt) {
                dispatch('clickPonto', {
                    taxa: pt.x, custo: pt.y, recall: pt.customdata[0], precisao: pt.customdata[1]
                });
            }
        });

        div.removeAllListeners('plotly_hover');
        div.on('plotly_hover', (data) => {
            const ptModelo = data.points.find(p => p.curveNumber === 0);
            const ptRand = data.points.find(p => p.curveNumber === 1);

            if (ptModelo || ptRand) {
                hoverInfo = {
                    taxa: (ptModelo || ptRand).x,
                    modelo: ptModelo ? {
                        custo: ptModelo.y,
                        recall: ptModelo.customdata[0],
                        precisao: ptModelo.customdata[1]
                    } : null,
                    aleatorio: ptRand ? {
                        custo: ptRand.y,
                        recall: ptRand.customdata[0],
                        precisao: ptRand.customdata[1]
                    } : null
                };
            }
        });

        div.removeAllListeners('plotly_unhover');
        div.on('plotly_unhover', () => {
            hoverInfo = null;
        });
    }
</script>

<div class="chart-container">
    <div id="graficoDiv"></div>

    <aside class="hover-panel">
        {#if hoverInfo}
            <div class="hover-header">
                <span>Intervenção</span>
                <strong>{formatarPercentual(hoverInfo.taxa)}</strong>
            </div>

            {#if hoverInfo.modelo}
                <div class="metric-block modelo">
                    <div class="block-title">Modelo Preditivo</div>
                    <div class="row">
                        <span>Custo Total</span>
                        <strong>{formatarMoeda(hoverInfo.modelo.custo)}</strong>
                    </div>
                    <div class="row">
                        <span>Recall</span>
                        <strong>{formatarPercentual(hoverInfo.modelo.recall)}</strong>
                    </div>
                    <div class="row">
                        <span>Precisão</span>
                        <strong>{formatarPercentual(hoverInfo.modelo.precisao)}</strong>
                    </div>
                </div>
            {/if}

            {#if hoverInfo.aleatorio}
                <div class="metric-block aleatorio">
                    <div class="block-title">Seleção Aleatória</div>
                    <div class="row">
                        <span>Custo Total</span>
                        <strong>{formatarMoeda(hoverInfo.aleatorio.custo)}</strong>
                    </div>
                    <div class="row">
                        <span>Recall</span>
                        <strong>{formatarPercentual(hoverInfo.aleatorio.recall)}</strong>
                    </div>
                    <div class="row">
                        <span>Precisão</span>
                        <strong>{formatarPercentual(hoverInfo.aleatorio.precisao)}</strong>
                    </div>
                </div>
            {/if}

            {#if hoverInfo.modelo && hoverInfo.aleatorio}
                {@const economia = hoverInfo.aleatorio.custo - hoverInfo.modelo.custo}
                <div class="economia-box" class:positiva={economia >= 0}>
                    <span>Economia vs. Aleatório</span>
                    <strong>{formatarMoeda(economia)}</strong>
                </div>
            {/if}
        {:else}
            <div class="hover-placeholder">
                Passe o mouse sobre o gráfico para inspecionar e comparar as curvas.
            </div>
        {/if}
    </aside>
</div>

<style>
    .chart-container {
        position: relative;
        flex: 1;
        min-height: 0;
        background: white;
        border-radius: 10px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        padding: 10px;
    }

    #graficoDiv {
        width: 100%;
        height: 100%;
    }

    .hover-panel {
        position: absolute;
        top: 125px;
        right: 18px;
        width: 220px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        pointer-events: none;
        font-size: 0.8rem;
    }

    .hover-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 6px 10px;
        background: #f1f5f9;
        border-radius: 6px;
        color: var(--imds-dark-blue);
    }

    .metric-block {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-left: 3px solid #cbd5e1;
        border-radius: 6px;
        padding: 8px 10px;
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    .metric-block.modelo {
        border-left-color: var(--imds-blue);
    }

    .metric-block.aleatorio {
        border-left-color: #94a3b8;
    }

    .block-title {
        font-size: 0.72rem;
        font-weight: 700;
        text-transform: uppercase;
        color: #64748b;
        margin-bottom: 2px;
    }

    .row {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        color: #475569;
    }

    .row strong {
        color: var(--imds-dark-blue);
        font-weight: 700;
        white-space: nowrap;
    }

    .economia-box {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 7px 10px;
        border-radius: 6px;
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #991b1b;
    }

    .economia-box.positiva {
        background: #f0fdf4;
        border-color: #bbf7d0;
        color: var(--imds-green);
    }

    .economia-box span {
        font-size: 0.7rem;
        font-weight: 600;
        text-transform: uppercase;
    }

    .economia-box strong {
        font-size: 0.9rem;
        font-weight: 800;
    }

    .hover-placeholder {
        padding: 12px;
        border: 1px dashed #cbd5e1;
        border-radius: 8px;
        color: #94a3b8;
        font-size: 0.76rem;
        line-height: 1.4;
        text-align: center;
    }
</style>