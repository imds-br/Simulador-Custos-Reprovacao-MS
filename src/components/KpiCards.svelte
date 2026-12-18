<script>
    import { formatarMoeda, formatarPercentual } from '../utils.js';
    import InfoTooltip from './InfoTooltip.svelte';
    export let ponto;

    const formatarInteiro = (n) => (n ?? 0).toLocaleString('pt-BR');
</script>

<div class="kpis-wrapper">
    <div class="kpis-subtitle">
        <span class="dot"></span>
        <span>Estatísticas referentes ao ponto de decisão marcado no gráfico</span>
    </div>

    <div class="kpis">
        <div class="card border-blue">
            <div class="card-header">
                <h4>Volume de Intervenção</h4>
                <InfoTooltip text="Percentual e quantidade absoluta de alunos da rede selecionados para receber a intervenção, priorizados pelo maior risco previsto." />
            </div>
            <p>
                {formatarPercentual(ponto.taxa_escolhida)}
                <span class="abs-count">
                    ({formatarInteiro(ponto.n_tratados_escolhidos)}/{formatarInteiro(ponto.n_alunos)} alunos)
                </span>
            </p>
        </div>

        <div class="card border-orange">
            <div class="card-header">
                <h4>Custo Total Esperado</h4>
                <InfoTooltip text="Custo financeiro total estimado para toda a rede, somando o investimento na intervenção dos selecionados com o custo das reprovações não evitadas." />
            </div>
            <p>{formatarMoeda(ponto.custo_escolhido)}</p>
        </div>

        <div class="card border-green">
            <div class="card-header">
                <h4>Recall (Captura)</h4>
                <InfoTooltip text="Proporção de alunos que reprovariam e que foram corretamente identificados e incluídos na intervenção (Verdadeiros Positivos / Total de Reprovados)." />
            </div>
            <p>
                {formatarPercentual(ponto.recall_escolhido)}
                <span class="abs-count">
                    ({formatarInteiro(ponto.tps_escolhidos)}/{formatarInteiro(ponto.total_positivos)} reprovados)
                </span>
            </p>
        </div>

        <div class="card border-purple">
            <div class="card-header">
                <h4>Precisão (Acerto)</h4>
                <InfoTooltip text="Proporção de alunos que receberam a intervenção e que de fato precisavam dela, ou seja, que reprovariam sem apoio (Verdadeiros Positivos / Total de Tratados)." />
            </div>
            <p>
                {formatarPercentual(ponto.precisao_escolhida || 0)}
                <span class="abs-count">
                    ({formatarInteiro(ponto.tps_escolhidos)}/{formatarInteiro(ponto.n_tratados_escolhidos)} tratados)
                </span>
            </p>
        </div>
    </div>
</div>

<style>
    .kpis-wrapper {
        flex-shrink: 0;
        margin-bottom: 15px;
    }

    .kpis-subtitle {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
        font-size: 0.8rem;
        color: #7f8c8d;
        font-weight: 500;
    }

    .dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background-color: var(--imds-orange);
        display: inline-block;
        flex-shrink: 0;
    }

    .kpis { 
        display: flex; 
        gap: 20px; 
    }
    
    .card { 
        background: white; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.04); flex: 1; border-top: 4px solid #ddd;
        padding: 12px 20px; 
    }
    
    .card.border-blue { border-top-color: var(--imds-blue); }
    .card.border-orange { border-top-color: var(--imds-orange); }
    .card.border-green { border-top-color: var(--imds-green); }
    .card.border-purple { border-top-color: var(--imds-purple); }

    .card-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 4px;
    }
    
    .card h4 { margin: 0; color: #7f8c8d; font-size: 0.75rem; text-transform: uppercase; }
    .card p { margin: 0; font-size: 1.3rem; font-weight: 800; color: var(--imds-dark-blue); }

    .abs-count {
        font-size: 0.85rem;
        font-weight: 600;
        color: #7f8c8d;
        margin-left: 4px;
        white-space: nowrap;
    }
</style>