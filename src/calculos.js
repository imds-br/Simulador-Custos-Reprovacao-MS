export function calcularMetricas(matriz, custoTutoria, custoRepeticao, efetividade) {
    const { thresholds, tps, fps, fns, n_alunos } = matriz;
    const efetividadeDec = efetividade / 100;
    const totalPositivos = tps.length > 0 ? tps[0] + fns[0] : 0;

    const taxa_tratados = [];
    const n_tratados = [];
    const custos_totais = [];
    const custos_aleatorios = [];
    const recalls = [];
    const precisions = [];

    for (let i = 0; i < thresholds.length; i++) {
        const tp = tps[i];
        const fp = fps[i];
        const fn = fns[i];
        const trat = tp + fp;
        const frac = n_alunos > 0 ? trat / n_alunos : 0;

        n_tratados.push(trat);
        taxa_tratados.push(frac * 100);

        custos_totais.push(
            trat * custoTutoria +
            fn * custoRepeticao +
            tp * (1 - efetividadeDec) * custoRepeticao
        );

        custos_aleatorios.push(
            trat * custoTutoria +
            (1 - frac) * totalPositivos * custoRepeticao +
            frac * totalPositivos * (1 - efetividadeDec) * custoRepeticao
        );

        recalls.push(tp + fn > 0 ? (tp / (tp + fn)) * 100 : 0);
        precisions.push(trat > 0 ? (tp / trat) * 100 : 0);
    }

    return {
        thresholds,
        taxa_tratados,
        n_tratados,
        tps,
        n_alunos,
        total_positivos: totalPositivos,
        custos_totais,
        custos_aleatorios,
        recalls,
        precisions
    };
}

export function encontrarPontoEscolhido(metricas, criterio, valorAlvo) {
    let idx = 0;

    if (criterio === "Custo Mínimo (Ótimo Matemático)") {
        let minVal = Infinity;
        metricas.custos_totais.forEach((v, i) => {
            if (v < minVal) { minVal = v; idx = i; }
        });
    } else if (criterio === "Recall Alvo (Captura)") {
        let minDiff = Infinity;
        metricas.recalls.forEach((v, i) => {
            const diff = Math.abs(v - valorAlvo);
            if (diff < minDiff) { minDiff = diff; idx = i; }
        });
    } else if (criterio === "Precisão Alvo (Acerto)") {
        let minDiff = Infinity;
        metricas.precisions.forEach((v, i) => {
            const diff = Math.abs(v - valorAlvo);
            if (diff < minDiff) { minDiff = diff; idx = i; }
        });
    }

    return {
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