const varianteModel = require('../models/variante.model');
const produtoModel = require('../models/produto.model');


// 1. LISTAR AS VARIANTES DE UM PRODUTO
exports.index = async (req, res) => {

    try {

        // Obter o ID do produto através do endereço
        const idProduto = Number(req.params.idProduto);

        // Validar o identificador
        if (!Number.isSafeInteger(idProduto) || idProduto <= 0) {
            return res.status(400).send(
                'Identificador do produto inválido.'
            );
        }

        // Consultar o produto no PostgreSQL
        const produto = await produtoModel.findById(idProduto);

        // Verificar se o produto existe
        if (!produto) {
            return res.status(404).send(
                'Produto não encontrado.'
            );
        }

        // Consultar as variantes deste produto
        const variantes = await varianteModel.findByProduto(idProduto);

        
        // Apresentar a página de variantes
        res.render('variantes', {
            produto: produto,
            variantes: variantes,
            pagina: 'produtos'
        });


    } catch (erro) {

        console.error('Erro ao consultar variantes:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar as variantes.'
        );

    }

};



// 2. APRESENTAR O FORMULÁRIO DE CRIAÇÃO
exports.novo = async (req, res) => {

    try {

        // Obter o ID do produto através do endereço
        const idProduto = Number(req.params.idProduto);

        // Validar o identificador
        if (!Number.isSafeInteger(idProduto) || idProduto <= 0) {
            return res.status(400).send(
                'Identificador do produto inválido.'
            );
        }

        // Consultar o produto no PostgreSQL
        const produto = await produtoModel.findById(idProduto);

        // Verificar se o produto existe
        if (!produto) {
            return res.status(404).send(
                'Produto não encontrado.'
            );
        }

        // Apresentar o formulário Nova Variante
        res.render('variante-novo', {
            produto: produto,
            pagina: 'produtos'
        });

    } catch (erro) {

        console.error('Erro ao carregar formulário de variante:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar o formulário.'
        );

    }

};




// 3. CRIAR UMA NOVA VARIANTE
exports.criar = async (req, res) => {

    try {

        // Obter o ID do produto através do endereço
        const idProduto = Number(req.params.idProduto);

        // Receber e limpar os dados do formulário
        const sku = typeof req.body.sku === 'string'
            ? req.body.sku.trim()
            : '';

        const tamanho = typeof req.body.tamanho === 'string'
            ? req.body.tamanho.trim()
            : '';

        const cor = typeof req.body.cor === 'string'
            ? req.body.cor.trim()
            : '';

        // Validar o identificador do produto
        if (!Number.isSafeInteger(idProduto) || idProduto <= 0) {
            return res.status(400).send(
                'Identificador do produto inválido.'
            );
        }

        // Validar o SKU
        if (!sku || sku.length > 50) {
            return res.status(400).send(
                'O SKU é obrigatório e deve ter no máximo 50 caracteres.'
            );
        }

        // Validar o tamanho
        const tamanhosPermitidos = [
            'XS', 'S', 'M', 'L', 'XL', 'XXL', 'Único'
        ];

        if (!tamanhosPermitidos.includes(tamanho)) {
            return res.status(400).send(
                'Seleciona um tamanho válido.'
            );
        }

        // Validar a cor
        if (!cor || cor.length > 50) {
            return res.status(400).send(
                'A cor é obrigatória e deve ter no máximo 50 caracteres.'
            );
        }

        // Verificar se o produto existe
        const produto = await produtoModel.findById(idProduto);

        if (!produto) {
            return res.status(404).send(
                'Produto não encontrado.'
            );
        }

        // Preparar os dados para o Model
        const dados = {
            id_produto: idProduto,
            sku: sku,
            tamanho: tamanho,
            cor: cor
        };

        // Guardar a variante no PostgreSQL
        await varianteModel.create(dados);

        // Regressar às variantes do produto
        res.redirect(
            `/produtos/${idProduto}/variantes`
        );

    } catch (erro) {

        console.error('Erro ao criar variante:', erro);

        // SKU ou combinação de tamanho/cor duplicados
        if (erro.code === '23505') {
            return res.status(409).send(
                'Já existe uma variante com este SKU ou com esta combinação de tamanho e cor.'
            );
        }

        // Produto inexistente
        if (erro.code === '23503') {
            return res.status(400).send(
                'O produto selecionado não existe.'
            );
        }

        // Outros erros
        res.status(500).send(
            'Ocorreu um erro ao criar a variante.'
        );

    }

};




// 4. APRESENTAR O FORMULÁRIO DE EDIÇÃO
exports.editar = async (req, res) => {

    try {

        // Obter os identificadores através do endereço
        const idProduto = Number(req.params.idProduto);
        const idVariante = Number(req.params.idVariante);

        // Validar os identificadores
        if (
            !Number.isSafeInteger(idProduto) ||
            idProduto <= 0 ||
            !Number.isSafeInteger(idVariante) ||
            idVariante <= 0
        ) {
            return res.status(400).send(
                'Identificador do produto ou da variante inválido.'
            );
        }

        // Consultar o produto no PostgreSQL
        const produto = await produtoModel.findById(idProduto);

        // Verificar se o produto existe
        if (!produto) {
            return res.status(404).send(
                'Produto não encontrado.'
            );
        }

        // Consultar a variante associada ao produto
        const variante = await varianteModel.findById(
            idVariante,
            idProduto
        );

        // Verificar se a variante existe neste produto
        if (!variante) {
            return res.status(404).send(
                'Variante não encontrada neste produto.'
            );
        }

        // Apresentar o formulário preenchido
        res.render('variante-editar', {
            produto: produto,
            variante: variante,
            pagina: 'produtos'
        });

    } catch (erro) {

        console.error('Erro ao carregar variante:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar a variante.'
        );

    }

};




 // 5. ATUALIZAR UMA VARIANTE
exports.atualizar = async (req, res) => {

    try {

        // Obter os identificadores através do endereço
        const idProduto = Number(req.params.idProduto);
        const idVariante = Number(req.params.idVariante);

        // Validar os identificadores
        if (
            !Number.isSafeInteger(idProduto) ||
            idProduto <= 0 ||
            !Number.isSafeInteger(idVariante) ||
            idVariante <= 0
        ) {
            return res.status(400).send(
                'Identificador do produto ou da variante inválido.'
            );
        }

        // Receber e limpar os dados do formulário
        const sku = typeof req.body.sku === 'string'
            ? req.body.sku.trim()
            : '';

        const tamanho = typeof req.body.tamanho === 'string'
            ? req.body.tamanho.trim()
            : '';

        const cor = typeof req.body.cor === 'string'
            ? req.body.cor.trim()
            : '';

        // Validar o SKU
        if (!sku || sku.length > 50) {
            return res.status(400).send(
                'O SKU é obrigatório e deve ter no máximo 50 caracteres.'
            );
        }

        // Validar o tamanho
        const tamanhosPermitidos = [
            'XS', 'S', 'M', 'L', 'XL', 'XXL', 'Único'
        ];

        if (!tamanhosPermitidos.includes(tamanho)) {
            return res.status(400).send(
                'Seleciona um tamanho válido.'
            );
        }

        // Validar a cor
        if (!cor || cor.length > 50) {
            return res.status(400).send(
                'A cor é obrigatória e deve ter no máximo 50 caracteres.'
            );
        }

        // Confirmar que o produto existe
        const produto = await produtoModel.findById(idProduto);

        if (!produto) {
            return res.status(404).send(
                'Produto não encontrado.'
            );
        }

        // Preparar os dados para atualização
        const dados = {
            sku: sku,
            tamanho: tamanho,
            cor: cor
        };

        // Atualizar a variante no PostgreSQL
        const varianteAtualizada = await varianteModel.update(
            idVariante,
            idProduto,
            dados
        );

        // Verificar se a variante pertence ao produto
        if (!varianteAtualizada) {
            return res.status(404).send(
                'Variante não encontrada neste produto.'
            );
        }

        // Regressar à lista de variantes
        res.redirect(
            `/produtos/${idProduto}/variantes`
        );

    } catch (erro) {

        console.error('Erro ao atualizar variante:', erro);

        // SKU ou combinação de tamanho/cor duplicados
        if (erro.code === '23505') {
            return res.status(409).send(
                'Já existe uma variante com este SKU ou com esta combinação de tamanho e cor.'
            );
        }

        // Outros erros
        res.status(500).send(
            'Ocorreu um erro ao atualizar a variante.'
        );

    }

};

