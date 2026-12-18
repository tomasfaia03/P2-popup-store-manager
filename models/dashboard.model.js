const db = require('./db');

// CONSULTAR OS INDICADORES DO DASHBOARD
exports.obterIndicadores = async () => {

    const resultado = await db.query(`
        SELECT

            -- Total de Pop-up Stores registadas
            (
                SELECT COUNT(*)
                FROM popup_store
            ) AS total_popups,

            -- Total de produtos ativos
            (
                SELECT COUNT(*)
                FROM produto
                WHERE ativo = TRUE
            ) AS produtos_ativos,

            -- Total de vendas concluídas
            (
                SELECT COUNT(*)
                FROM venda
                WHERE estado = 'Concluída'
            ) AS vendas_concluidas,

            -- Faturação das vendas concluídas
            (
                SELECT COALESCE(SUM(total), 0)
                FROM venda
                WHERE estado = 'Concluída'
            ) AS faturacao_total,

            -- Total de unidades disponíveis
            (
                SELECT COALESCE(SUM(quantidade), 0)
                FROM stock
            ) AS unidades_stock,

            -- Registos de stock esgotados
            (
                SELECT COUNT(*)
                FROM stock
                WHERE quantidade = 0
            ) AS variantes_esgotadas
    `);

    return resultado.rows[0];

};
