<script>
    import InfoTooltip from './InfoTooltip.svelte';
    import logoImds from '../assets/IMDS_Logo_RGB_Preferencial.png';

    export let modelo; 
    export let criterio; 
    export let valor_alvo;
    export let efetividade;
    export let c_tutoria; 
    export let c_repeticao; 
    export let c_evasao;

    function atualizarNumero(event, valorAtual, setter) {
        const texto = event.currentTarget.value.trim();
        const numero = Number(texto);

        if (texto === '' || Number.isNaN(numero)) {
            event.currentTarget.value = valorAtual;
            return;
        }
        setter(numero);
    }
</script>

<aside class="sidebar">
    <!-- Logo centralizada -->
    <div class="logo-container">
        <img src={logoImds} alt="Logo do Instituto">
    </div>
    
    <div class="label-row">
        <label>Ponto de Previsão:</label>
        <InfoTooltip position="right" text="Momento do ano letivo em que o risco de reprovação é estimado. Modelos mais avançados incorporam notas e frequência recentes, aumentando a precisão." />
    </div>
    <select bind:value={modelo}>
        <option>Estrutural</option>
        <option>1º Bimestre</option>
        <option>2º Bimestre</option>
    </select>

    <div class="label-row">
        <label>Critério de Decisão:</label>
        <InfoTooltip position="right" text="Regra usada para escolher o ponto de corte na curva: minimizar o custo esperado, atingir uma meta de Recall ou Precisão, ou selecionar manualmente clicando no gráfico." />
    </div>
    <select bind:value={criterio}>
        <option>Custo Mínimo (Ótimo Matemático)</option>
        <option>Recall Alvo (Captura)</option>
        <option>Precisão Alvo (Acerto)</option>
        <option value="Personalizado">Personalizado</option> 
    </select>

    <!-- Controles de Alvo -->
    {#if criterio === "Personalizado"}
        <div class="label-row">
            <label class="destaque">Seleção Manual Ativa:</label>
            <InfoTooltip position="right" text="O ponto de corte está travado na taxa escolhida no gráfico. Altere os custos ou a efetividade abaixo para simular o impacto financeiro nesse ponto." />
        </div>
        <small style="margin-bottom: 15px;">Você clicou no gráfico para travar o ponto de intervenção. Mexa nos custos abaixo para ver o impacto financeiro nele.</small>

    {:else if criterio === "Recall Alvo (Captura)"}
        <div class="label-row">
            <label class="destaque">Alvo de Recall:</label>
            <InfoTooltip position="right" text="Define o percentual mínimo de alunos em risco real de reprovação que a política deve alcançar." />
        </div>
        <div class="control-group">
            <input type="range" min="1" max="100" step="1" bind:value={valor_alvo}>
            <div class="input-number-container">
                <input
                    type="number"
                    min="1"
                    max="100"
                    step="1"
                    value={valor_alvo}
                    on:change={(e) => atualizarNumero(e, valor_alvo, (v) => (valor_alvo = v))}
                >
                <span>%</span>
            </div>
        </div>
        <small>Garante que {valor_alvo}% dos alunos em risco serão atendidos.</small>
    
    {:else if criterio === "Precisão Alvo (Acerto)"}
        <div class="label-row">
            <label class="destaque">Alvo de Precisão:</label>
            <InfoTooltip position="right" text="Define o percentual mínimo de acerto desejado entre os alunos escolhidos para receber a intervenção." />
        </div>
        <div class="control-group">
            <input type="range" min="1" max="100" step="1" bind:value={valor_alvo}>
            <div class="input-number-container">
                <input
                    type="number"
                    min="1"
                    max="100"
                    step="1"
                    value={valor_alvo}
                    on:change={(e) => atualizarNumero(e, valor_alvo, (v) => (valor_alvo = v))}
                >
                <span>%</span>
            </div>
        </div>
        <small>Garante que {valor_alvo}% das intervenções pagas vão para quem precisa.</small>
    {/if}
    
    <hr>

    <div class="label-row">
        <label>Efetividade da Intervenção:</label>
        <InfoTooltip position="right" text="Proporção de alunos em risco atendidos pela intervenção que efetivamente conseguem evitar a reprovação ao final do ano." />
    </div>
    <div class="control-group">
        <input type="range" min="0" max="100" step="1" bind:value={efetividade}>
        <div class="input-number-container">
            <input
                type="number"
                min="0"
                max="100"
                step="1"
                value={efetividade}
                on:change={(e) => atualizarNumero(e, efetividade, (v) => (efetividade = v))}
            >
            <span>%</span>
        </div>
    </div>

    <!-- Controles Financeiros -->
    <div class="label-row">
        <label>Custo da Intervenção:</label>
        <InfoTooltip position="right" text="Gasto médio anual por aluno atendido para ofertar a tutoria ou programa de recomposição de aprendizagem." />
    </div>
    <div class="control-group">
        <input type="range" min="0" max="5000" step="100" bind:value={c_tutoria}>
        <div class="input-number-container">
            <span>R$</span>
            <input
                type="number"
                min="0"
                max="10000"
                step="100"
                value={c_tutoria}
                on:change={(e) => atualizarNumero(e, c_tutoria, (v) => (c_tutoria = v))}
            >
        </div>
    </div>

    <div class="label-row">
        <label>Custo Reprovação (1 Ano):</label>
        <InfoTooltip position="right" text="Custo financeiro estimado para a rede de ensino quando um aluno reprova e precisa cursar novamente o ano letivo." />
    </div>
    <div class="control-group">
        <input type="range" min="0" max="50000" step="1000" bind:value={c_repeticao}>
        <div class="input-number-container">
            <span>R$</span>
            <input
                type="number"
                min="0"
                max="100000"
                step="1000"
                value={c_repeticao}
                on:change={(e) => atualizarNumero(e, c_repeticao, (v) => (c_repeticao = v))}
            >
        </div>
    </div>
</aside>

<style>
    .sidebar { width: 260px; background: #ffffff; padding: 20px; border-right: 1px solid #e1e8ed; overflow-y: auto; }
    
    .logo-container { text-align: center; margin-bottom: 25px; }
    .logo-container img { max-width: 240px; height: auto; border-radius: 4px; }

    .label-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-top: 20px;
    }
    
    label { display: block; margin-top: 0; font-weight: 600; font-size: 0.85rem; color: var(--imds-dark-blue); }
    label.destaque { color: var(--imds-blue); }
    select { width: 100%; margin-top: 8px; padding: 6px; border: 1px solid #ccc; border-radius: 6px; font-size: 0.85rem; }
    small { display: block; color: #7f8c8d; font-size: 0.75rem; margin-top: 6px; line-height: 1.3; }
    hr { border: 0; border-top: 1px solid #eee; margin: 25px 0; }

    .control-group { display: flex; flex-direction: column; gap: 10px; margin-top: 10px; }
    
    .input-number-container { display: flex; align-items: center; justify-content: flex-end; gap: 6px; color: #7f8c8d; font-size: 0.85rem; font-weight: 600; }
    .input-number-container input[type="number"] { width: 85px; padding: 5px 8px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 0.9rem; font-weight: 700; color: var(--imds-dark-blue); text-align: right; background-color: #f9fafb; transition: all 0.2s; }
    .input-number-container input[type="number"]:focus { outline: none; border-color: var(--imds-blue); background-color: #ffffff; box-shadow: 0 0 0 2px rgba(0, 132, 181, 0.1); }
    
    .input-number-container input[type="number"]::-webkit-inner-spin-button, 
    .input-number-container input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
    .input-number-container input[type="number"] { -moz-appearance: textfield; }

    input[type="range"] { -webkit-appearance: none; width: 100%; background: transparent; }
    input[type="range"]:focus { outline: none; }
    
    input[type="range"]::-webkit-slider-runnable-track { width: 100%; height: 4px; cursor: pointer; background: #cbd5e1; border-radius: 4px; }
    input[type="range"]::-webkit-slider-thumb { height: 16px; width: 16px; border-radius: 50%; background: var(--imds-blue); cursor: pointer; -webkit-appearance: none; margin-top: -6px; box-shadow: 0 2px 4px rgba(0,0,0,0.15); transition: transform 0.1s, background-color 0.2s; }
    input[type="range"]::-webkit-slider-thumb:hover { background: var(--imds-orange); transform: scale(1.15); }

    input[type="range"]::-moz-range-track { width: 100%; height: 4px; cursor: pointer; background: #cbd5e1; border-radius: 4px; }
    input[type="range"]::-moz-range-thumb { height: 16px; width: 16px; border-radius: 50%; background: var(--imds-blue); cursor: pointer; border: none; box-shadow: 0 2px 4px rgba(0,0,0,0.15); transition: transform 0.1s, background-color 0.2s; }
    input[type="range"]::-moz-range-thumb:hover { background: var(--imds-orange); transform: scale(1.15); }
</style>