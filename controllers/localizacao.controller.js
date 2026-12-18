// Importar o Model das localizações
const localizacaoModel = require('../models/localizacao.model');



// 1. LISTAR LOCALIZAÇÕES
exports.index = async (req, res) => {

    try {

        // Consultar as localizações no PostgreSQL
        const localizacoes = await localizacaoModel.findAll();

        // Apresentar a página EJS
        res.render('localizacoes', {
            localizacoes: localizacoes,
            pagina: 'localizacoes'
        });

    } catch (erro) {

        console.error('Erro ao consultar localizações:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar as localizações.'
        );

    }

};


// 2. APRESENTAR FORMULÁRIO DE CRIAÇÃO
exports.novo = (req, res) => {

    res.render('localizacao-novo', {
        pagina: 'localizacoes'
    });

};




// 3. CRIAR UMA NOVA LOCALIZAÇÃO
exports.criar = async (req, res) => {

    try {

        // Receber os dados enviados pelo formulário
        const nome = req.body.nome;
        const morada = req.body.morada;
        const cidade = req.body.cidade;

        // Validar campos obrigatórios
        if (
            !nome || !nome.trim() ||
            !morada || !morada.trim() ||
            !cidade || !cidade.trim()
        ) {
            return res.status(400).send(
                'Todos os campos são obrigatórios.'
            );
        }

        // Validar o tamanho máximo dos campos
        if (
            nome.trim().length > 120 ||
            morada.trim().length > 200 ||
            cidade.trim().length > 100
        ) {
            return res.status(400).send(
                'Um ou mais campos excedem o tamanho permitido.'
            );
        }

        // Preparar os dados para o Model
        const dados = {
            nome: nome.trim(),
            morada: morada.trim(),
            cidade: cidade.trim()
        };

        // Guardar a localização no PostgreSQL
        await localizacaoModel.create(dados);

        // Regressar à listagem
        res.redirect('/localizacoes');

    } catch (erro) {

        console.error('Erro ao criar localização:', erro);

        res.status(500).send(
            'Ocorreu um erro ao criar a localização.'
        );

    }

};




// 4. APRESENTAR O FORMULÁRIO DE EDIÇÃO
exports.editar = async (req, res) => {

    try {

        // Obter o ID através da rota
        const id = Number(req.params.id);

        // Validar o identificador
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send(
                'Identificador da localização inválido.'
            );
        }

        // Consultar a localização no PostgreSQL
        const localizacao = await localizacaoModel.findById(id);

        // Verificar se a localização existe
        if (!localizacao) {
            return res.status(404).send(
                'Localização não encontrada.'
            );
        }

        // Apresentar o formulário com os dados
        res.render('localizacao-editar', {
            localizacao: localizacao,
            pagina: 'localizacoes'
        });

    } catch (erro) {

        console.error('Erro ao carregar localização:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar a localização.'
        );

    }

};




 // 5. ATUALIZAR UMA LOCALIZAÇÃO
exports.atualizar = async (req, res) => {

    try {

        // Obter o ID através da rota
        const id = Number(req.params.id);

        // Validar o identificador
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send(
                'Identificador da localização inválido.'
            );
        }

        // Receber os dados do formulário
        const nome = req.body.nome;
        const morada = req.body.morada;
        const cidade = req.body.cidade;

        // Validar os campos obrigatórios
        if (
            !nome || !nome.trim() ||
            !morada || !morada.trim() ||
            !cidade || !cidade.trim()
        ) {
            return res.status(400).send(
                'Todos os campos são obrigatórios.'
            );
        }

        // Validar o tamanho dos campos
        if (
            nome.trim().length > 120 ||
            morada.trim().length > 200 ||
            cidade.trim().length > 100
        ) {
            return res.status(400).send(
                'Um ou mais campos excedem o tamanho permitido.'
            );
        }

        // Preparar os dados para o Model
        const dados = {
            nome: nome.trim(),
            morada: morada.trim(),
            cidade: cidade.trim()
        };

        // Atualizar a localização no PostgreSQL
        const localizacaoAtualizada = await localizacaoModel.update(id, dados);

        // Verificar se a localização existe
        if (!localizacaoAtualizada) {
            return res.status(404).send(
                'Localização não encontrada.'
            );
        }

        // Regressar à listagem
        res.redirect('/localizacoes');

    } catch (erro) {

        console.error('Erro ao atualizar localização:', erro);

        res.status(500).send(
            'Ocorreu um erro ao atualizar a localização.'
        );

    }

};




 // 6. ELIMINAR UMA LOCALIZAÇÃO
exports.eliminar = async (req, res) => {

    try {

        // Obter o ID através da rota
        const id = Number(req.params.id);

        // Validar o identificador
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send(
                'Identificador da localização inválido.'
            );
        }

        // Eliminar a localização no PostgreSQL
        const localizacaoEliminada = await localizacaoModel.remove(id);

        // Verificar se a localização existe
        if (!localizacaoEliminada) {
            return res.status(404).send(
                'Localização não encontrada.'
            );
        }

        // Regressar à listagem
        res.redirect('/localizacoes');

    } catch (erro) {

        console.error('Erro ao eliminar localização:', erro);

        // A localização está associada a outros registos
        if (erro.code === '23503') {
            return res.status(409).send(
                'Não é possível eliminar esta localização ' +
                'porque está associada a uma ou mais Pop-up Stores.'
            );
        }

        // Outros erros
        res.status(500).send(
            'Ocorreu um erro ao eliminar a localização.'
        );

    }

};

