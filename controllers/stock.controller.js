const stockModel = require('../models/stock.model');
const popupModel = require('../models/popup.model');
const varianteModel = require('../models/variante.model');


// 1. LISTAR O STOCK DE UMA POP-UP STORE
exports.index = async (req, res) => {

    try {

        // Obter o ID da Pop-up através do endereço
        const idPopup = Number(req.params.idPopup);

        // Validar o identificador
        if (!Number.isSafeInteger(idPopup) || idPopup <= 0) {
            return res.status(400).send(
                'Identificador da Pop-up Store inválido.'
            );
        }

        // Consultar a Pop-up Store no PostgreSQL
        const popup = await popupModel.findById(idPopup);

        // Verificar se a Pop-up existe
        if (!popup) {
            return res.status(404).send(
                'Pop-up Store não encontrada.'
            );
        }

        // Consultar o stock desta Pop-up
        const stocks = await stockModel.findByPopup(idPopup);

        // Consultar o histórico de movimentos desta Pop-up
        const movimentos = await stockModel.findMovimentosByPopup(idPopup); 

        
        // Apresentar a página de gestão de stock
        res.render('stock', {
            popup: popup,
            stocks: stocks,
            movimentos: movimentos,
            pagina: 'popups'
        });


    } catch (erro) {

        console.error('Erro ao consultar stock:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar o stock.'
        );

    }

};



// 2. APRESENTAR O FORMULÁRIO DE ENTRADA DE STOCK
exports.novo = async (req, res) => {

    try {

        // Obter o ID da Pop-up através do endereço
        const idPopup = Number(req.params.idPopup);

        // Validar o identificador
        if (!Number.isSafeInteger(idPopup) || idPopup <= 0) {
            return res.status(400).send(
                'Identificador da Pop-up Store inválido.'
            );
        }

        // Consultar a Pop-up Store no PostgreSQL
        const popup = await popupModel.findById(idPopup);

        // Verificar se a Pop-up existe
        if (!popup) {
            return res.status(404).send(
                'Pop-up Store não encontrada.'
            );
        }

        // Consultar as variantes dos produtos ativos
        const variantes = await varianteModel.findAll();

        // Apresentar o formulário de entrada de stock
        res.render('stock-novo', {
            popup: popup,
            variantes: variantes,
            pagina: 'popups'
        });

    } catch (erro) {

        console.error('Erro ao carregar formulário de stock:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar o formulário de stock.'
        );

    }

};




// 3. REGISTAR UMA ENTRADA DE STOCK
exports.criar = async (req, res) => {

    try {

        // Obter o ID da Pop-up através do endereço
        const idPopup = Number(req.params.idPopup);

        // Receber os dados do formulário
        const idVariante = Number(req.body.id_variante);
        const quantidade = Number(req.body.quantidade);

        // Validar o ID da Pop-up
        if (!Number.isSafeInteger(idPopup) || idPopup <= 0) {
            return res.status(400).send(
                'Identificador da Pop-up Store inválido.'
            );
        }

        // Validar o ID da variante
        if (!Number.isSafeInteger(idVariante) || idVariante <= 0) {
            return res.status(400).send(
                'Seleciona uma variante válida.'
            );
        }

        // Validar a quantidade
        if (!Number.isSafeInteger(quantidade) || quantidade <= 0) {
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

        // Registar a entrada através de uma transação
        await stockModel.registarEntrada(
            idPopup,
            idVariante,
            quantidade
        );

        // Regressar à página de stock da Pop-up
        res.redirect(`/popups/${idPopup}/stock`);

    } catch (erro) {

        console.error('Erro ao registar entrada de stock:', erro);

        // Variante inexistente ou produto inativo
        if (
            erro.message ===
            'A variante não existe ou pertence a um produto inativo.'
        ) {
            return res.status(400).send(erro.message);
        }

        // Pop-up ou variante inexistente
        if (erro.code === '23503') {
            return res.status(400).send(
                'A Pop-up Store ou a variante selecionada não existe.'
            );
        }

        // Quantidade fora dos limites da base de dados
        if (erro.code === '22003' || erro.code === '23514') {
            return res.status(400).send(
                'A quantidade indicada não é válida para o stock.'
            );
        }

        res.status(500).send(
            'Ocorreu um erro ao registar a entrada de stock.'
        );

    }

};

