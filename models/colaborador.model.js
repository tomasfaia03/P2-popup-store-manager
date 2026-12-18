const db = require('./db');

// 1. LISTAR TODOS OS COLABORADORES
exports.findAll = async () => {

    const resultado = await db.query(`
        SELECT
            c.id_colaborador,
            c.nome,
            c.email,
            c.telefone,
            c.ativo,

            COUNT(pc.id_popup)::integer AS total_popups

        FROM colaborador c

        LEFT JOIN popup_colaborador pc
            ON c.id_colaborador = pc.id_colaborador

        GROUP BY
            c.id_colaborador,
            c.nome,
            c.email,
            c.telefone,
            c.ativo

        ORDER BY
            c.nome ASC,
            c.id_colaborador ASC
    `);

    return resultado.rows;

};


// 2. CONSULTAR UM COLABORADOR PELO ID
exports.findById = async (idColaborador) => {

    const resultado = await db.query(`
        SELECT
            id_colaborador,
            nome,
            email,
            telefone,
            ativo

        FROM colaborador

        WHERE id_colaborador = $1
    `, [idColaborador]);

    return resultado.rows[0];

};


// 3. CONSULTAR AS POP-UP STORES DE UM COLABORADOR
exports.findPopupsByColaborador = async (idColaborador) => {

    const resultado = await db.query(`
        SELECT
            ps.id_popup,
            ps.nome AS popup,
            pc.funcao

        FROM popup_colaborador pc

        INNER JOIN popup_store ps
            ON pc.id_popup = ps.id_popup

        WHERE pc.id_colaborador = $1

        ORDER BY ps.nome
    `, [idColaborador]);

    return resultado.rows;

};


// 4. CRIAR UM NOVO COLABORADOR
exports.create = async (dados) => {

    const { nome, email, telefone } = dados;

    const resultado = await db.query(`
        INSERT INTO colaborador (
            nome,
            email,
            telefone,
            ativo
        )
        VALUES (
            $1,
            $2,
            $3,
            TRUE
        )
        RETURNING
            id_colaborador,
            nome,
            email,
            telefone,
            ativo
    `, [
        nome,
        email,
        telefone
    ]);

    return resultado.rows[0];

};


// 5. ASSOCIAR UM COLABORADOR A UMA POP-UP STORE
exports.associarPopup = async (
    idColaborador,
    idPopup,
    funcao
) => {

    const resultado = await db.query(`
        INSERT INTO popup_colaborador (
            id_popup,
            id_colaborador,
            funcao
        )
        VALUES ($1, $2, $3)

        ON CONFLICT (id_popup, id_colaborador)
        DO UPDATE SET
            funcao = EXCLUDED.funcao

        RETURNING
            id_popup,
            id_colaborador,
            funcao
    `, [
        idPopup,
        idColaborador,
        funcao || null
    ]);

    return resultado.rows[0];

};


 
// 6. ATUALIZAR OS DADOS DE UM COLABORADOR
exports.update = async (idColaborador, dados) => {

    const { nome, email, telefone } = dados;

    const resultado = await db.query(`
        UPDATE colaborador

        SET
            nome = $1,
            email = $2,
            telefone = $3

        WHERE id_colaborador = $4

        RETURNING
            id_colaborador,
            nome,
            email,
            telefone,
            ativo
    `, [
        nome,
        email,
        telefone,
        idColaborador
    ]);

    return resultado.rows[0];

};


// 7. ATIVAR OU DESATIVAR UM COLABORADOR
exports.alterarEstado = async (idColaborador, ativo) => {

    const resultado = await db.query(`
        UPDATE colaborador

        SET ativo = $1

        WHERE id_colaborador = $2

        RETURNING
            id_colaborador,
            nome,
            email,
            telefone,
            ativo
    `, [
        ativo,
        idColaborador
    ]);

    return resultado.rows[0];

};




