export const cores = {
    dark_blue: "#1E325C",
    blue: "#0084B5",
    green: "#5E9333",
    yellow: "#F7A600",
    orange: "#EF7D00",
    red: "#D03642",
    purple: "#8968AA"
};

export const formatarMoeda = (valor) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);

export const formatarPercentual = (valor) => 
    new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(valor) + '%';