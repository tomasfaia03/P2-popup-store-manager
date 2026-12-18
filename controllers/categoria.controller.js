// Importar o Model das categorias
const categoriaModel = require('../models/categoria.model');



// 1. LISTAR TODAS AS CATEGORIAS
exports.index = async (req, res) => {

    try {

        // Consultar as categorias no PostgreSQL
        const categorias = await categoriaModel.findAll();

        // Apresentar a página EJS
        res.render('categorias', {
            categorias: categorias,
            pagina: 'categorias'
        });

    } catch (erro) {

        console.error('Erro ao consultar categorias:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar as categorias.'
        );

    }

};




// 2. APRESENTAR O FORMULÁRIO DE CRIAÇÃO
exports.novo = (req, res) => {

    res.render('categoria-novo', {
        pagina: 'categorias'
    });

};




// 3. CRIAR UMA NOVA CATEGORIA
exports.criar = async (req, res) => {

    try {

        // Receber o nome enviado pelo formulário
        const nome = req.body.nome;

        // Validar o campo obrigatório
        if (!nome || !nome.trim()) {
            return res.status(400).send(
                'O nome da categoria é obrigatório.'
            );
        }

        // Validar o tamanho máximo
        if (nome.trim().length > 100) {
            return res.status(400).send(
                'O nome da categoria não pode ter mais de 100 caracteres.'
            );
        }

        // Preparar os dados para o Model
        const dados = {
            nome: nome.trim()
        };

        // Guardar a categoria no PostgreSQL
        await categoriaModel.create(dados);

        // Regressar à listagem
        res.redirect('/categorias');

    } catch (erro) {

        console.error('Erro ao criar categoria:', erro);

        // Verificar se já existe uma categoria com o mesmo nome
        if (erro.code === '23505') {
            return res.status(409).send(
                'Já existe uma categoria com esse nome.'
            );
        }

        // Outros erros
        res.status(500).send(
            'Ocorreu um erro ao criar a categoria.'
        );

    }

};



// 4. APRESENTAR O FORMULÁRIO DE EDIÇÃO
exports.editar = async (req, res) => {

    try {

        // Obter o ID da categoria através do endereço
        const id = req.params.id;

        // Consultar a categoria no PostgreSQL
        const categoria = await categoriaModel.findById(id);

        // Verificar se a categoria existe
        if (!categoria) {
            return res.status(404).send(
                'Categoria não encontrada.'
            );
        }

        // Apresentar o formulário preenchido
        res.render('categoria-editar', {
            categoria: categoria,
            pagina: 'categorias'
        });

    } catch (erro) {

        console.error('Erro ao carregar categoria:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar a categoria.'
        );

    }

};




// 5. ATUALIZAR UMA CATEGORIA
exports.atualizar = async (req, res) => {

    try {

        // Obter o ID da categoria
        const id = req.params.id;

        // Receber e limpar o nome introduzido
        const nome = typeof req.body.nome === 'string'
            ? req.body.nome.trim()
            : '';

        // Validar o nome
        if (!nome) {
            return res.status(400).send(
                'O nome da categoria é obrigatório.'
            );
        }

        if (nome.length > 100) {
            return res.status(400).send(
                'O nome não pode ter mais de 100 caracteres.'
            );
        }

        // Atualizar no PostgreSQL
        const categoriaAtualizada = await categoriaModel.update(id, {
            nome: nome
        });

        // Verificar se a categoria existe
        if (!categoriaAtualizada) {
            return res.status(404).send(
                'Categoria não encontrada.'
            );
        }

        // Regressar à lista de categorias
        res.redirect('/categorias');

    } catch (erro) {

        console.error('Erro ao atualizar categoria:', erro);

        // Impedir nomes duplicados
        if (erro.code === '23505') {
            return res.status(409).send(
                'Já existe uma categoria com esse nome.'
            );
        }

        res.status(500).send(
            'Ocorreu um erro ao atualizar a categoria.'
        );

    }

};




// 6. ELIMINAR UMA CATEGORIA
exports.eliminar = async (req, res) => {

    try {

        // Obter o ID da categoria a eliminar
        const id = req.params.id;

        // Eliminar a categoria no PostgreSQL
        const categoriaEliminada = await categoriaModel.remove(id);

        // Verificar se a categoria existia
        if (!categoriaEliminada) {
            return res.status(404).send(
                'Categoria não encontrada.'
            );
        }

        // Regressar à lista de categorias
        res.redirect('/categorias');

    } catch (erro) {

        console.error('Erro ao eliminar categoria:', erro);

        // Impedir a eliminação de categorias com produtos associados
        if (erro.code === '23503') {
            return res.status(409).send(
                'Não é possível eliminar esta categoria porque existem produtos associados.'
            );
        }

        // Outros erros
        res.status(500).send(
            'Ocorreu um erro ao eliminar a categoria.'
        );

    }

};

