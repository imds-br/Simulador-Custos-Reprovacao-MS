<script>
    export let aberto = false;

    function fechar() {
        aberto = false;
    }

    function handleKeydown(event) {
        if (aberto && event.key === 'Escape') {
            fechar();
        }
    }
</script>

<svelte:window on:keydown={handleKeydown} />

{#if aberto}
    <!-- Fundo escurecido (fecha ao clicar fora) -->
    <div class="modal-backdrop" on:click={fechar} role="presentation">
        <!-- Caixa do modal (impede que o clique interno feche a janela) -->
        <div
            class="modal-content"
            on:click|stopPropagation
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
        >
            <header class="modal-header">
                <h2 id="modal-title">Metodologia e Cálculos do Simulador</h2>
                <button type="button" class="close-btn" on:click={fechar} aria-label="Fechar">
                    ×
                </button>
            </header>

            <div class="modal-body">
                <section>
                    <h3>1. Ordenação por Risco (Pontos de Previsão)</h3>
                    <p>
                        O modelo preditivo estima, para cada estudante da rede, a probabilidade de reprovação ao final do ano letivo. Os alunos são ordenados do <strong>maior para o menor risco previsto</strong>, com o tratamento sempre sendo aplicado aos primeiros alunos da lista.
                    </p>
                    <p>
                        Conforme o <strong>Ponto de Previsão</strong> avança no ano (do modelo <em>Estrutural</em> para o <em>1º</em> e <em>2º Bimestre</em>), novas informações de desempenho e frequência são incorporadas, aumentando a capacidade de discriminação do modelo.
                    </p>
                </section>

                <section>
                    <h3>2. Curva de Custo Total Esperado</h3>
                    <p>
                        Para cada ponto de corte possível (de 0% a 100% da rede atendida), os estudantes são divididos em três grupos relevantes para o cálculo financeiro:
                    </p>
                    <ul>
                        <li><strong>Verdadeiros Positivos (TP):</strong> alunos que reprovariam e receberam a intervenção.</li>
                        <li><strong>Falsos Positivos (FP):</strong> alunos que não reprovariam, mas receberam a intervenção.</li>
                        <li><strong>Falsos Negativos (FN):</strong> alunos que reprovariam e ficaram de fora da intervenção.</li>
                    </ul>

                    <div class="formula-box">
                        <span class="formula-label">Custo Total Esperado =</span>
                        <code>
                            (TP + FP) × C<sub>intervenção</sub> + FN × C<sub>reprovação</sub> + TP × (1 − Efetividade) × C<sub>reprovação</sub>
                        </code>
                    </div>

                    <p>
                        Todos os selecionados (<em>TP + FP</em>) geram o custo da intervenção; todos os não atendidos em risco (<em>FN</em>) geram o custo de reprovação; e, entre os alunos em risco atendidos (<em>TP</em>), a parcela em que a intervenção não surtiu efeito (<em>1 − Efetividade</em>) ainda incorre no custo de reprovação.
                    </p>
                </section>

                <section>
                    <h3>3. Indicadores de Desempenho</h3>
                    <ul>
                        <li>
                            <strong>Volume de Intervenção:</strong> percentual da rede selecionado para receber a política — <code>(TP + FP) / N</code>.
                        </li>
                        <li>
                            <strong>Recall (Captura):</strong> proporção de todos os alunos que reprovariam que foram efetivamente alcançados pela intervenção — <code>TP / (TP + FN)</code>.
                        </li>
                        <li>
                            <strong>Precisão (Acerto):</strong> proporção dos alunos atendidos que realmente precisavam da intervenção — <code>TP / (TP + FP)</code>.
                        </li>
                    </ul>
                </section>

                <section>
                    <h3>4. Critérios de Decisão</h3>
                    <ul>
                        <li><strong>Custo Mínimo (Ótimo Matemático):</strong> escolhe automaticamente o ponto da curva que minimiza o custo total esperado da política.</li>
                        <li><strong>Recall Alvo / Precisão Alvo:</strong> encontra o ponto de corte mais próximo da meta operacional definida na barra lateral.</li>
                        <li><strong>Personalizado:</strong> permite clicar diretamente em qualquer ponto da curva no gráfico para fixar o volume de intervenção e testar diferentes cenários de custo e efetividade.</li>
                    </ul>
                </section>
            </div>

            <footer class="modal-footer">
                <button type="button" class="primary-btn" on:click={fechar}>Fechar</button>
            </footer>
        </div>
    </div>
{/if}

<style>
    .modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.55);
        backdrop-filter: blur(2px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        padding: 20px;
    }

    .modal-content {
        background: #ffffff;
        width: 100%;
        max-width: 760px;
        max-height: 85vh;
        border-radius: 12px;
        box-shadow: 0 20px 45px rgba(0, 0, 0, 0.25);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border-top: 5px solid var(--imds-blue);
    }

    .modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 18px 24px;
        border-bottom: 1px solid #e2e8f0;
        flex-shrink: 0;
    }

    .modal-header h2 {
        margin: 0;
        font-size: 1.15rem;
        color: var(--imds-dark-blue);
    }

    .close-btn {
        background: transparent;
        border: none;
        font-size: 1.6rem;
        line-height: 1;
        color: #64748b;
        cursor: pointer;
        padding: 2px 6px;
        border-radius: 6px;
        transition: background-color 0.15s, color 0.15s;
    }

    .close-btn:hover {
        background-color: #f1f5f9;
        color: var(--imds-dark-blue);
    }

    .modal-body {
        padding: 20px 24px;
        overflow-y: auto;
        color: #334155;
        font-size: 0.9rem;
        line-height: 1.55;
    }

    .modal-body section {
        margin-bottom: 20px;
    }

    .modal-body section:last-child {
        margin-bottom: 0;
    }

    .modal-body h3 {
        margin: 0 0 8px 0;
        font-size: 0.98rem;
        color: var(--imds-dark-blue);
    }

    .modal-body p {
        margin: 0 0 10px 0;
    }

    .modal-body ul {
        margin: 6px 0 10px 0;
        padding-left: 20px;
    }

    .modal-body li {
        margin-bottom: 6px;
    }

    .formula-box {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-left: 4px solid var(--imds-orange);
        border-radius: 6px;
        padding: 12px 16px;
        margin: 12px 0;
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    .formula-label {
        font-size: 0.78rem;
        font-weight: 700;
        text-transform: uppercase;
        color: #64748b;
    }

    .formula-box code {
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 0.85rem;
        color: var(--imds-dark-blue);
        background: transparent;
        padding: 0;
    }

    .modal-body code {
        background: #f1f5f9;
        padding: 1px 5px;
        border-radius: 4px;
        font-size: 0.84rem;
        color: var(--imds-dark-blue);
    }

    .modal-footer {
        padding: 14px 24px;
        border-top: 1px solid #e2e8f0;
        display: flex;
        justify-content: flex-end;
        flex-shrink: 0;
        background: #f8fafc;
    }

    .primary-btn {
        background-color: var(--imds-blue);
        color: #ffffff;
        border: none;
        padding: 8px 20px;
        border-radius: 6px;
        font-size: 0.85rem;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.15s;
    }

    .primary-btn:hover {
        background-color: var(--imds-dark-blue);
    }
</style>