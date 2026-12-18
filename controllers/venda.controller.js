const vendaModel = require('../models/venda.model');
const popupModel = require('../models/popup.model');
const stockModel = require('../models/stock.model');



// 1. LISTAR TODAS AS VENDAS
exports.index = async (req, res) => {

    try {

        // Consultar as vendas no PostgreSQL
        const vendas = await vendaModel.findAll();

        // Apresentar a página EJS
        res.render('vendas', {
            vendas: vendas,
            pagina: 'vendas'
        });

    } catch (erro) {

        console.error('Erro ao consultar vendas:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar as vendas.'
        );

    }

};




 // 2. APRESENTAR O FORMULÁRIO DE NOVA VENDA
exports.novo = async (req, res) => {

    try {

        // Consultar as Pop-up Stores no PostgreSQL
        const popups = await popupModel.findAll();

        // Apresentar o formulário de nova venda
        res.render('venda-novo', {
            popups: popups,
            pagina: 'vendas'
        });

    } catch (erro) {

        console.error('Erro ao carregar formulário de venda:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar o formulário de venda.'
        );

    }

};




// 3. REGISTAR UMA NOVA VENDA
exports.criar = async (req, res) => {

    try {

        // Receber os dados enviados pelo formulário
        const idPopup = Number(req.body.id_popup);
        const idStock = Number(req.body.id_stock);
        const quantidade = Number(req.body.quantidade);

        // Validar o identificador da Pop-up
        if (!Number.isSafeInteger(idPopup) || idPopup <= 0) {
            return res.status(400).send(
                'Seleciona uma Pop-up Store válida.'
            );
        }

        // Validar o identificador do stock
        if (!Number.isSafeInteger(idStock) || idStock <= 0) {
            return res.status(400).send(
                'Seleciona um produto e variante válidos.'
            );
        }

        // Validar a quantidade
        if (
            !Number.isSafeInteger(quantidade) ||
            quantidade <= 0
        ) {
            return res.status(400).send(
                'A quantidade deve ser um número inteiro positivo.'
            );
        }

        // Confirmar que a Pop-up existe
        const popup = await popupModel.findById(idPopup);

        if (!popup) {
            return res.status(404).send(
                'Pop-up Store não encontrada.'
            );
        }

        // Registar a venda numa transação PostgreSQL
        const venda = await vendaModel.registarVenda(
            idPopup,
            idStock,
            quantidade
        );

        // Regressar à listagem de vendas
        res.redirect('/vendas');

    } catch (erro) {

        console.error('Erro ao registar venda:', erro);

        // Stock insuficiente
        if (
            erro.message ===
            'Stock insuficiente para realizar a venda.'
        ) {
            return res.status(409).send(erro.message);
        }

        // Stock de outra Pop-up
        if (
            erro.message ===
            'O stock selecionado não pertence a esta Pop-up Store.'
        ) {
            return res.status(400).send(erro.message);
        }

        // Produto inativo
        if (
            erro.message ===
            'Não é possível vender um produto inativo.'
        ) {
            return res.status(400).send(erro.message);
        }

        // Violação de uma chave estrangeira
        if (erro.code === '23503') {
            return res.status(400).send(
                'Os dados selecionados não são válidos para esta venda.'
            );
        }

        // Violação de uma restrição CHECK
        if (erro.code === '23514') {
            return res.status(400).send(
                'A venda não respeita as regras da base de dados.'
            );
        }

        // Outros erros
        res.status(500).send(
            'Ocorreu um erro ao registar a venda.'
        );

    }

};




 // 4. CONSULTAR OS DETALHES DE UMA VENDA
exports.detalhe = async (req, res) => {

    try {

        // Obter o ID da venda através do endereço
        const idVenda = Number(req.params.id);

        // Validar o identificador
        if (!Number.isSafeInteger(idVenda) || idVenda <= 0) {
            return res.status(400).send(
                'Identificador da venda inválido.'
            );
        }

        // Consultar os dados gerais da venda
        const venda = await vendaModel.findById(idVenda);

        // Verificar se a venda existe
        if (!venda) {
            return res.status(404).send(
                'Venda não encontrada.'
            );
        }

        // Consultar os produtos e variantes vendidos
        const detalhes = await vendaModel.findDetalhes(idVenda);

        
        // Apresentar a página de detalhes da venda
        res.render('venda-detalhe', {
            venda: venda,
            detalhes: detalhes,
            pagina: 'vendas'
        });


    } catch (erro) {

        console.error('Erro ao consultar detalhes da venda:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar os detalhes da venda.'
        );

    }

};



// 5. CONSULTAR STOCK DISPONÍVEL PARA VENDA
exports.stockDisponivel = async (req, res) => {

    try {

        // Obter o ID da Pop-up Store
        const idPopup = Number(req.params.idPopup);

        // Validar o identificador
        if (!Number.isSafeInteger(idPopup) || idPopup <= 0) {
            return res.status(400).json({
                erro: 'Identificador da Pop-up Store inválido.'
            });
        }

        // Confirmar que a Pop-up existe
        const popup = await popupModel.findById(idPopup);

        if (!popup) {
            return res.status(404).json({
                erro: 'Pop-up Store não encontrada.'
            });
        }

        // Consultar as variantes disponíveis
        const stocks = await stockModel.findDisponiveisByPopup(
            idPopup
        );

        // Enviar os resultados em JSON
        res.json(stocks);

    } catch (erro) {

        console.error(
            'Erro ao consultar stock disponível:',
            erro
        );

        res.status(500).json({
            erro: 'Ocorreu um erro ao consultar o stock disponível.'
        });

    }

};

