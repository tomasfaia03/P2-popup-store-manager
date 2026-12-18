const colaboradorModel = require('../models/colaborador.model');
const popupModel = require('../models/popup.model');



// 1. LISTAR TODOS OS COLABORADORES
exports.index = async (req, res) => {

    try {

        // Consultar os colaboradores no PostgreSQL
        const colaboradores = await colaboradorModel.findAll();

        // Calcular os indicadores da página
        const totalColaboradores = colaboradores.length;

        const colaboradoresAtivos = colaboradores.filter(
            colaborador => colaborador.ativo === true
        ).length;

        const colaboradoresInativos =
            totalColaboradores - colaboradoresAtivos;

        // Apresentar a página de Colaboradores
        res.render('colaboradores', {
            colaboradores,
            totalColaboradores,
            colaboradoresAtivos,
            colaboradoresInativos,
            pagina: 'colaboradores'
        });

    } catch (erro) {

        console.error('Erro ao listar colaboradores:', erro);

        res.status(500).send(
            'Ocorreu um erro ao carregar os colaboradores.'
        );

    }

};


// 2. CONSULTAR OS DETALHES DE UM COLABORADOR
exports.detalhe = async (req, res) => {

    try {

        // Obter o identificador a partir do endereço
        const idColaborador = Number(req.params.id);

        // Validar o identificador
        if (
            !Number.isSafeInteger(idColaborador) ||
            idColaborador <= 0
        ) {
            return res.status(400).send(
                'Identificador do colaborador inválido.'
            );
        }

        // Consultar os dados gerais do colaborador
        const colaborador = await colaboradorModel.findById(
            idColaborador
        );

        // Verificar se existe
        if (!colaborador) {
            return res.status(404).send(
                'Colaborador não encontrado.'
            );
        }

        // Consultar as Pop-up Stores associadas
        const popups = await colaboradorModel.findPopupsByColaborador(
            idColaborador
        );

        // Apresentar os detalhes do colaborador
        res.render('colaborador-detalhe', {
        colaborador,
        popups,
        pagina: 'colaboradores'
    });

    } catch (erro) {

        console.error(
            'Erro ao consultar detalhes do colaborador:',
            erro
        );

        res.status(500).send(
            'Ocorreu um erro ao carregar o colaborador.'
        );

    }

};


// 3. APRESENTAR O FORMULÁRIO DE NOVO COLABORADOR
exports.novo = (req, res) => {

    res.render('colaborador-novo', {
        pagina: 'colaboradores',
        erro: null,
        dados: {
            nome: '',
            email: '',
            telefone: ''
        }
    });

};


// 4. CRIAR UM NOVO COLABORADOR
exports.criar = async (req, res) => {

    // Obter e limpar os dados enviados pelo formulário
    const nome = String(req.body.nome || '').trim();
    const email = String(req.body.email || '').trim();
    const telefone = String(req.body.telefone || '').trim();

    const dados = {
        nome,
        email,
        telefone
    };

    // Função para voltar ao formulário com uma mensagem
    const mostrarErro = (mensagem, estado = 400) => {

        return res.status(estado).render('colaborador-novo', {
            pagina: 'colaboradores',
            erro: mensagem,
            dados
        });

    };

    // Validar o nome obrigatório
    if (!nome) {
        return mostrarErro('O nome do colaborador é obrigatório.');
    }

    // Validar o tamanho do nome
    if (nome.length > 150) {
        return mostrarErro(
            'O nome do colaborador é demasiado comprido.'
        );
    }

    // Validar o formato do email, quando preenchido
    if (
        email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
        return mostrarErro('Introduz um email válido.');
    }

    try {

        // Guardar o colaborador no PostgreSQL
        await colaboradorModel.create({
            nome,
            email: email || null,
            telefone: telefone || null
        });

        // Regressar à listagem
        return res.redirect('/colaboradores');

    } catch (erro) {

        console.error('Erro ao criar colaborador:', erro);

        // Tratar violações de valores únicos, se existirem
        if (erro.code === '23505') {
            return mostrarErro(
                'Já existe um colaborador com estes dados.',
                409
            );
        }

        return mostrarErro(
            'Ocorreu um erro ao guardar o colaborador.',
            500
        );

    }

};


// 5. APRESENTAR O FORMULÁRIO DE ASSOCIAÇÃO
exports.novaAssociacao = async (req, res) => {

    try {

        const idColaborador = Number(req.params.id);

        if (
            !Number.isSafeInteger(idColaborador) ||
            idColaborador <= 0
        ) {
            return res.status(400).send(
                'Identificador do colaborador inválido.'
            );
        }

        // Consultar o colaborador
        const colaborador = await colaboradorModel.findById(
            idColaborador
        );

        if (!colaborador) {
            return res.status(404).send(
                'Colaborador não encontrado.'
            );
        }

        // Consultar as Pop-up Stores disponíveis
        const popups = await popupModel.findAll();

        // Apresentar o formulário
        res.render('colaborador-associar', {
            colaborador,
            popups,
            pagina: 'colaboradores',
            erro: null
        });

    } catch (erro) {

        console.error(
            'Erro ao carregar formulário de associação:',
            erro
        );

        res.status(500).send(
            'Ocorreu um erro ao carregar o formulário.'
        );

    }

};


// 6. ASSOCIAR UM COLABORADOR A UMA POP-UP STORE
exports.criarAssociacao = async (req, res) => {


    try {

        const idColaborador = Number(req.params.id);
        const idPopup = Number(req.body.id_popup);

        const funcao = String(req.body.funcao || '').trim();

        // Validar os identificadores
        if (
            !Number.isSafeInteger(idColaborador) ||
            idColaborador <= 0
        ) {
            return res.status(400).send(
                'Identificador do colaborador inválido.'
            );
        }

        if (
            !Number.isSafeInteger(idPopup) ||
            idPopup <= 0
        ) {
            return res.status(400).send(
                'Seleciona uma Pop-up Store válida.'
            );
        }

        // Validar o tamanho da função
        if (funcao.length > 100) {
            return res.status(400).send(
                'A função indicada é demasiado comprida.'
            );
        }

        // Confirmar que o colaborador existe e está ativo
        const colaborador = await colaboradorModel.findById(
            idColaborador
        );

        if (!colaborador) {
            return res.status(404).send(
                'Colaborador não encontrado.'
            );
        }

        if (!colaborador.ativo) {
            return res.status(400).send(
                'Não é possível associar um colaborador inativo.'
            );
        }

        // Confirmar que a Pop-up Store existe
        const popup = await popupModel.findById(idPopup);

        if (!popup) {
            return res.status(404).send(
                'Pop-up Store não encontrada.'
            );
        }

        // Guardar a associação no PostgreSQL
        await colaboradorModel.associarPopup(
            idColaborador,
            idPopup,
            funcao || null
        );

        // Regressar aos detalhes do colaborador
        return res.redirect(
            `/colaboradores/${idColaborador}/detalhe`
        );

    } catch (erro) {

        console.error(
            'Erro ao associar colaborador à Pop-up Store:',
            erro
        );

        if (erro.code === '23503') {
            return res.status(400).send(
                'O colaborador ou a Pop-up Store não existe.'
            );
        }

        if (erro.code === '42P10') {
            return res.status(500).send(
                'A tabela de associações não tem a restrição UNIQUE esperada.'
            );
        }

        return res.status(500).send(
            'Ocorreu um erro ao associar o colaborador.'
        );

    }

};


 
// 7. APRESENTAR O FORMULÁRIO DE EDIÇÃO
exports.editar = async (req, res) => {

    try {

        const idColaborador = Number(req.params.id);

        // Validar o identificador
        if (
            !Number.isSafeInteger(idColaborador) ||
            idColaborador <= 0
        ) {
            return res.status(400).send(
                'Identificador do colaborador inválido.'
            );
        }

        // Consultar os dados atuais do colaborador
        const colaborador = await colaboradorModel.findById(
            idColaborador
        );

        if (!colaborador) {
            return res.status(404).send(
                'Colaborador não encontrado.'
            );
        }

        // Apresentar o formulário de edição
        return res.render('colaborador-editar', {
            colaborador,
            pagina: 'colaboradores',
            erro: null
        });

    } catch (erro) {

        console.error(
            'Erro ao carregar a edição do colaborador:',
            erro
        );

        return res.status(500).send(
            'Ocorreu um erro ao carregar o formulário de edição.'
        );

    }

};


// 8. GUARDAR AS ALTERAÇÕES DO COLABORADOR
exports.atualizar = async (req, res) => {

    const idColaborador = Number(req.params.id);

    // Validar o identificador
    if (
        !Number.isSafeInteger(idColaborador) ||
        idColaborador <= 0
    ) {
        return res.status(400).send(
            'Identificador do colaborador inválido.'
        );
    }

    // Obter os dados enviados pelo formulário
    const nome = String(req.body.nome || '').trim();
    const email = String(req.body.email || '').trim();
    const telefone = String(req.body.telefone || '').trim();

    // Guardar os dados para voltar a preencher o formulário
    const dadosFormulario = {
        id_colaborador: idColaborador,
        nome,
        email,
        telefone
    };

    // Mostrar uma mensagem de erro sem perder os dados
    const mostrarErro = (mensagem, estado = 400) => {

        return res.status(estado).render('colaborador-editar', {
            colaborador: dadosFormulario,
            pagina: 'colaboradores',
            erro: mensagem
        });

    };

    // Validar o nome obrigatório
    if (!nome) {
        return mostrarErro(
            'O nome do colaborador é obrigatório.'
        );
    }

    // Validar o comprimento do nome
    if (nome.length > 150) {
        return mostrarErro(
            'O nome não pode ultrapassar 150 caracteres.'
        );
    }

    // Validar o formato do email quando preenchido
    if (
        email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
        return mostrarErro(
            'Introduz um endereço de email válido.'
        );
    }

    try {

        // Atualizar o colaborador no PostgreSQL
        const colaboradorAtualizado =
            await colaboradorModel.update(idColaborador, {
                nome,
                email: email || null,
                telefone: telefone || null
            });

        // Confirmar que o colaborador ainda existe
        if (!colaboradorAtualizado) {
            return res.status(404).send(
                'Colaborador não encontrado.'
            );
        }

        // Regressar à página de detalhes
        return res.redirect(
            `/colaboradores/${idColaborador}/detalhe`
        );

    } catch (erro) {

        console.error(
            'Erro ao atualizar colaborador:',
            erro
        );

        if (erro.code === '23505') {
            return mostrarErro(
                'Já existe um colaborador com estes dados.',
                409
            );
        }

        return mostrarErro(
            'Ocorreu um erro ao guardar as alterações.',
            500
        );

    }

};


// 9. ATIVAR OU DESATIVAR UM COLABORADOR
exports.alterarEstado = async (req, res) => {

    try {

        // Obter o identificador do colaborador
        const idColaborador = Number(req.params.id);

        // Validar o identificador
        if (
            !Number.isSafeInteger(idColaborador) ||
            idColaborador <= 0
        ) {
            return res.status(400).send(
                'Identificador do colaborador inválido.'
            );
        }

        // Consultar o colaborador no PostgreSQL
        const colaborador = await colaboradorModel.findById(
            idColaborador
        );

        if (!colaborador) {
            return res.status(404).send(
                'Colaborador não encontrado.'
            );
        }

        // Inverter o estado atual
        const novoEstado = !colaborador.ativo;

        // Atualizar o estado na base de dados
        const colaboradorAtualizado =
            await colaboradorModel.alterarEstado(
                idColaborador,
                novoEstado
            );

        if (!colaboradorAtualizado) {
            return res.status(404).send(
                'Colaborador não encontrado.'
            );
        }

        // Regressar à página de detalhes
        return res.redirect(
            `/colaboradores/${idColaborador}/detalhe`
        );

    } catch (erro) {

        console.error(
            'Erro ao alterar estado do colaborador:',
            erro
        );

        return res.status(500).send(
            'Ocorreu um erro ao alterar o estado do colaborador.'
        );

    }

};




