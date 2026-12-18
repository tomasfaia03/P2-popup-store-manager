const stockModel = require('../models/stock.model');

// 1. APRESENTAR O STOCK GLOBAL
exports.index = async (req, res) => {

    try {

        // Consultar o stock de todas as Pop-up Stores
        const stocks = await stockModel.findAll();

        // Calcular o número total de variantes em stock
        const totalVariantes = stocks.length;

        // Calcular a quantidade total de unidades disponíveis
        const totalUnidades = stocks.reduce(
            (total, stock) => total + Number(stock.quantidade),
            0
        );

        // Contar as variantes sem stock
        const variantesEsgotadas = stocks.filter(
            stock => Number(stock.quantidade) === 0
        ).length;

        // Apresentar a página de Stock Global
        res.render('stock-global', {
            stocks: stocks,
            totalVariantes: totalVariantes,
            totalUnidades: totalUnidades,
            variantesEsgotadas: variantesEsgotadas,
            pagina: 'stock'
        });

    } catch (erro) {

        console.error('Erro ao carregar stock global:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar o stock global.'
        );

    }

};
