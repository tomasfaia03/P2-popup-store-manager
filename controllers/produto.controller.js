const produtoModel = require('../models/produto.model');
const categoriaModel = require('../models/categoria.model');



// 1. LISTAR TODOS OS PRODUTOS
exports.index = async (req, res) => {

    try {

        // Consultar os produtos no PostgreSQL
        const produtos = await produtoModel.findAll();

        // Apresentar a página EJS
        res.render('produtos', {
            produtos: produtos,
            pagina: 'produtos'
        });

    } catch (erro) {

        console.error('Erro ao consultar produtos:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar os produtos.'
        );

    }

};




// 2. APRESENTAR O FORMULÁRIO DE CRIAÇÃO
exports.novo = async (req, res) => {

    try {

        // Consultar as categorias existentes no PostgreSQL
        const categorias = await categoriaModel.findAll();

        // Apresentar o formulário Novo Produto
        res.render('produto-novo', {
            categorias: categorias,
            pagina: 'produtos'
        });

    } catch (erro) {

        console.error('Erro ao carregar formulário de produto:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar o formulário.'
        );

    }

};




// 3. CRIAR UM NOVO PRODUTO
exports.criar = async (req, res) => {

    try {

        // Receber e limpar os dados do formulário
        const nome = typeof req.body.nome === 'string'
            ? req.body.nome.trim()
            : '';

        const descricao = typeof req.body.descricao === 'string'
            ? req.body.descricao.trim()
            : '';

        const idCategoria = Number(req.body.id_categoria);

        const precoTexto = String(req.body.preco_base ?? '').trim();
        const precoBase = Number(precoTexto);

        const ativo = req.body.ativo;

        // Validar o nome
        if (!nome || nome.length > 150) {
            return res.status(400).send(
                'O nome do produto é obrigatório e deve ter no máximo 150 caracteres.'
            );
        }

        // Validar a categoria
        if (!Number.isSafeInteger(idCategoria) || idCategoria <= 0) {
            return res.status(400).send(
                'Seleciona uma categoria válida.'
            );
        }

        // Validar o preço
        if (
            !precoTexto ||
            !Number.isFinite(precoBase) ||
            precoBase < 0 ||
            !/^\d+(\.\d{1,2})?$/.test(precoTexto) ||
            precoBase > 99999999.99
        ) {
            return res.status(400).send(
                'Introduz um preço válido, com no máximo duas casas decimais.'
            );
        }

        // Validar o estado
        if (ativo !== 'true' && ativo !== 'false') {
            return res.status(400).send(
                'Seleciona um estado válido para o produto.'
            );
        }

        // Preparar os dados para o Model
        const dados = {
            id_categoria: idCategoria,
            nome: nome,
            descricao: descricao || null,
            preco_base: precoBase,
            ativo: ativo === 'true'
        };

        // Guardar o produto no PostgreSQL
        await produtoModel.create(dados);

        // Regressar ao catálogo
        res.redirect('/produtos');

    } catch (erro) {

        console.error('Erro ao criar produto:', erro);

        // A categoria selecionada já não existe
        if (erro.code === '23503') {
            return res.status(400).send(
                'A categoria selecionada não existe.'
            );
        }

        res.status(500).send(
            'Ocorreu um erro ao criar o produto.'
        );

    }

};




 // 4. APRESENTAR O FORMULÁRIO DE EDIÇÃO
exports.editar = async (req, res) => {

    try {

        // Obter o ID do produto através do endereço
        const id = req.params.id;

        // Consultar o produto no PostgreSQL
        const produto = await produtoModel.findById(id);

        // Verificar se o produto existe
        if (!produto) {
            return res.status(404).send(
                'Produto não encontrado.'
            );
        }

        // Consultar as categorias no PostgreSQL
        const categorias = await categoriaModel.findAll();

        // Apresentar o formulário preenchido
        res.render('produto-editar', {
            produto: produto,
            categorias: categorias,
            pagina: 'produtos'
        });

    } catch (erro) {

        console.error('Erro ao carregar produto:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar o produto.'
        );

    }

};




// 5. ATUALIZAR UM PRODUTO
exports.atualizar = async (req, res) => {

    try {

        // Obter o ID do produto
        const id = Number(req.params.id);

        // Validar o ID
        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).send(
                'Identificador do produto inválido.'
            );
        }

        // Receber e limpar os dados do formulário
        const nome = typeof req.body.nome === 'string'
            ? req.body.nome.trim()
            : '';

        const descricao = typeof req.body.descricao === 'string'
            ? req.body.descricao.trim()
            : '';

        const idCategoria = Number(req.body.id_categoria);

        const precoTexto = String(req.body.preco_base ?? '').trim();
        const precoBase = Number(precoTexto);

        const ativo = req.body.ativo;

        // Validar o nome
        if (!nome || nome.length > 150) {
            return res.status(400).send(
                'O nome do produto é obrigatório e deve ter no máximo 150 caracteres.'
            );
        }

        // Validar a categoria
        if (!Number.isSafeInteger(idCategoria) || idCategoria <= 0) {
            return res.status(400).send(
                'Seleciona uma categoria válida.'
            );
        }

        // Validar o preço
        if (
            !precoTexto ||
            !Number.isFinite(precoBase) ||
            precoBase < 0 ||
            !/^\d+(\.\d{1,2})?$/.test(precoTexto) ||
            precoBase > 99999999.99
        ) {
            return res.status(400).send(
                'Introduz um preço válido, com no máximo duas casas decimais.'
            );
        }

        // Validar o estado
        if (ativo !== 'true' && ativo !== 'false') {
            return res.status(400).send(
                'Seleciona um estado válido para o produto.'
            );
        }

        // Preparar os dados
        const dados = {
            id_categoria: idCategoria,
            nome: nome,
            descricao: descricao || null,
            preco_base: precoBase,
            ativo: ativo === 'true'
        };

        // Atualizar no PostgreSQL
        const produtoAtualizado = await produtoModel.update(id, dados);

        // Verificar se o produto existe
        if (!produtoAtualizado) {
            return res.status(404).send(
                'Produto não encontrado.'
            );
        }

        // Regressar ao catálogo
        res.redirect('/produtos');

    } catch (erro) {

        console.error('Erro ao atualizar produto:', erro);

        // Categoria inexistente
        if (erro.code === '23503') {
            return res.status(400).send(
                'A categoria selecionada não existe.'
            );
        }

        res.status(500).send(
            'Ocorreu um erro ao atualizar o produto.'
        );

    }

};


// 6. ELIMINAR UM PRODUTO
exports.eliminar = (req, res) => {

    res.send('Eliminação de produto por implementar.');

};


// 7. DESATIVAR UM PRODUTO
exports.desativar = async (req, res) => {

    try {

        // Obter e validar o ID do produto
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).send(
                'Identificador do produto inválido.'
            );
        }

        // Desativar o produto no PostgreSQL
        const produtoDesativado = await produtoModel.deactivate(id);

        // Verificar se o produto existe
        if (!produtoDesativado) {
            return res.status(404).send(
                'Produto não encontrado.'
            );
        }

        // Regressar ao catálogo de produtos
        res.redirect('/produtos');

    } catch (erro) {

        console.error('Erro ao desativar produto:', erro);

        res.status(500).send(
            'Ocorreu um erro ao desativar o produto.'
        );

    }

};

