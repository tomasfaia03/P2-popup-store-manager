const dashboardModel = require('../models/dashboard.model');


// APRESENTAR O DASHBOARD COM DADOS REAIS
exports.index = async (req, res) => {

    try {

        // Consultar os indicadores no PostgreSQL
        const indicadores = await dashboardModel.obterIndicadores();

        // Apresentar a página inicial
        
res.render('index', {
    indicadores: indicadores,

    // Compatibilidade com o Dashboard atual
    estatisticas: {
        faturacao: Number(indicadores.faturacao_total),
        totalPopups: Number(indicadores.total_popups),
        produtosAtivos: Number(indicadores.produtos_ativos),
        vendasConcluidas: Number(indicadores.vendas_concluidas),
        unidadesStock: Number(indicadores.unidades_stock),
        variantesEsgotadas: Number(indicadores.variantes_esgotadas)
    },

    pagina: 'dashboard'
});


    } catch (erro) {

        console.error('Erro ao carregar o Dashboard:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar o Dashboard.'
        );

    }

};



