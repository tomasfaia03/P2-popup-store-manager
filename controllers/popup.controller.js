// Dados temporários das Pop-up Stores
const popupModel = require('../models/popup.model');
const localizacaoModel = require('../models/localizacao.model');

// 1. LISTAR TODAS AS POP-UP STORES
exports.index = async (req, res) => {

    try {

        // Consultar as Pop-up Stores no PostgreSQL
        const popups = await popupModel.findAll();

        // Enviar os resultados para a View
        res.render('popups', {
            popups: popups,
            pagina: 'popups'
        });

    } catch (erro) {

        console.error('Erro ao consultar Pop-up Stores:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar as Pop-up Stores.'
        );

    }

};


// 2. APRESENTAR O FORMULÁRIO DE CRIAÇÃO
exports.novo = async (req, res) => {

    try {

        // Consultar as localizações no PostgreSQL
        const localizacoes = await localizacaoModel.findAll();

        // Apresentar o formulário de criação
        res.render('popup-novo', {
            localizacoes: localizacoes,
            pagina: 'popups'
        });

    } catch (erro) {

        console.error('Erro ao carregar localizações:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar o formulário.'
        );

    }

};




// 3. CRIAR UMA NOVA POP-UP STORE
exports.criar = async (req, res) => {

    try {

        // Receber os dados enviados pelo formulário
        const nome = req.body.nome;
        const id_localizacao = Number(req.body.id_localizacao);
        const dataInicio = req.body.dataInicio;
        const dataFim = req.body.dataFim;
        const estado = req.body.estado;

        // Validar os campos obrigatórios
        if (
            !nome ||
            !req.body.id_localizacao ||
            !dataInicio ||
            !dataFim ||
            !estado
        ) {
            return res.status(400).send(
                'Todos os campos são obrigatórios.'
            );
        }

        // Validar o identificador da localização
        if (!Number.isInteger(id_localizacao) || id_localizacao <= 0) {
            return res.status(400).send(
                'Localização inválida.'
            );
        }

        // Validar as datas
        if (dataFim < dataInicio) {
            return res.status(400).send(
                'A data de fim não pode ser anterior à data de início.'
            );
        }

        // Validar o estado
        if (!['Planeada', 'Ativa', 'Concluída'].includes(estado)) {
            return res.status(400).send(
                'Estado inválido.'
            );
        }

        // Preparar os dados para o Model
        const dados = {
            nome: nome,
            id_localizacao: id_localizacao,
            dataInicio: dataInicio,
            dataFim: dataFim,
            estado: estado
        };

        // Guardar a nova Pop-up Store no PostgreSQL
        await popupModel.create(dados);

        // Regressar à listagem
        res.redirect('/popups');

    } catch (erro) {

        console.error('Erro ao criar Pop-up Store:', erro);

        res.status(500).send(
            'Ocorreu um erro ao criar a Pop-up Store.'
        );

    }

};





// 4. APRESENTAR O FORMULÁRIO DE EDIÇÃO
exports.editar = async (req, res) => {

    try {

        // Obter o ID através da rota
        const id = Number(req.params.id);

        // Consultar a Pop-up Store no PostgreSQL
        const popup = await popupModel.findById(id);

        // Verificar se a Pop-up Store existe
        if (!popup) {
            return res.status(404).send(
                'Pop-up Store não encontrada.'
            );
        }

        // Consultar todas as localizações no PostgreSQL
        const localizacoes = await localizacaoModel.findAll();

        // Enviar os dados para o formulário EJS
        res.render('popup-editar', {
            popup: popup,
            localizacoes: localizacoes,
            pagina: 'popups'
        });

    } catch (erro) {

        console.error('Erro ao carregar formulário de edição:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar a Pop-up Store.'
        );

    }

};





 // 5. ATUALIZAR UMA POP-UP STORE
exports.atualizar = async (req, res) => {

    try {

        // Obter o ID da Pop-up Store através da rota
        const id = Number(req.params.id);

        // Validar o ID
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send(
                'Identificador da Pop-up Store inválido.'
            );
        }

        // Receber os dados do formulário
        const nome = req.body.nome;
        const id_localizacao = Number(req.body.id_localizacao);
        const dataInicio = req.body.dataInicio;
        const dataFim = req.body.dataFim;
        const estado = req.body.estado;

        // Validar os campos obrigatórios
        if (
            !nome ||
            !req.body.id_localizacao ||
            !dataInicio ||
            !dataFim ||
            !estado
        ) {
            return res.status(400).send(
                'Todos os campos são obrigatórios.'
            );
        }

        // Validar a localização
        if (!Number.isInteger(id_localizacao) || id_localizacao <= 0) {
            return res.status(400).send(
                'Localização inválida.'
            );
        }

        // Validar as datas
        if (dataFim < dataInicio) {
            return res.status(400).send(
                'A data de fim não pode ser anterior à data de início.'
            );
        }

        // Validar o estado
        if (!['Planeada', 'Ativa', 'Concluída'].includes(estado)) {
            return res.status(400).send(
                'Estado inválido.'
            );
        }

        // Preparar os dados para o Model
        const dados = {
            nome: nome,
            id_localizacao: id_localizacao,
            dataInicio: dataInicio,
            dataFim: dataFim,
            estado: estado
        };

        // Atualizar a Pop-up Store no PostgreSQL
        const popupAtualizada = await popupModel.update(id, dados);

        // Verificar se o evento existe
        if (!popupAtualizada) {
            return res.status(404).send(
                'Pop-up Store não encontrada.'
            );
        }

        // Regressar à listagem
        res.redirect('/popups');

    } catch (erro) {

        console.error('Erro ao atualizar Pop-up Store:', erro);

        res.status(500).send(
            'Ocorreu um erro ao atualizar a Pop-up Store.'
        );

    }

};


// 6. ELIMINAR UMA POP-UP STORE

// 6. ELIMINAR UMA POP-UP STORE
exports.eliminar = async (req, res) => {

    try {

        // Obter o ID através da rota
        const id = Number(req.params.id);

        // Validar o identificador
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send(
                'Identificador da Pop-up Store inválido.'
            );
        }

        // Tentar eliminar a Pop-up Store no PostgreSQL
        const popupEliminada = await popupModel.remove(id);

        // Verificar se o evento existe
        if (!popupEliminada) {
            return res.status(404).send(
                'Pop-up Store não encontrada.'
            );
        }

        // Regressar à listagem
        res.redirect('/popups');

    } catch (erro) {

        console.error('Erro ao eliminar Pop-up Store:', erro);

        // Erro de chave estrangeira do PostgreSQL
        if (erro.code === '23503') {
            return res.status(409).send(
                'Não é possível eliminar esta Pop-up Store ' +
                'porque existem registos associados.'
            );
        }

        // Outros erros
        res.status(500).send(
            'Ocorreu um erro ao eliminar a Pop-up Store.'
        );

    }

};


