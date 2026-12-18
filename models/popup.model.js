
// Ligação à base de dados PostgreSQL
const db = require('./db');

// 1. CONSULTAR TODAS AS POP-UP STORES
exports.findAll = async () => {

    const resultado = await db.query(`
        SELECT
            p.id_popup AS id,
            p.nome,
            l.cidade AS localizacao,
            TO_CHAR(p.data_inicio, 'YYYY-MM-DD') AS "dataInicio",
            TO_CHAR(p.data_fim, 'YYYY-MM-DD') AS "dataFim",
            p.estado
        FROM popup_store p
        INNER JOIN localizacao l
            ON p.id_localizacao = l.id_localizacao
        ORDER BY p.id_popup
    `);

    return resultado.rows;

};


// 2. CONSULTAR UMA POP-UP STORE PELO ID
exports.findById = async (id) => {

    const resultado = await db.query(`
        SELECT
            p.id_popup AS id,
            p.nome,
            p.id_localizacao AS "idLocalizacao",
            l.cidade AS localizacao,
            TO_CHAR(p.data_inicio, 'YYYY-MM-DD') AS "dataInicio",
            TO_CHAR(p.data_fim, 'YYYY-MM-DD') AS "dataFim",
            p.estado
        FROM popup_store p
        INNER JOIN localizacao l
            ON p.id_localizacao = l.id_localizacao
        WHERE p.id_popup = $1
    `, [id]);

    return resultado.rows[0];

};


// 3. CRIAR UMA NOVA POP-UP STORE
exports.create = async (dados) => {

    const resultado = await db.query(`
        INSERT INTO popup_store
            (nome, id_localizacao, data_inicio, data_fim, estado)
        VALUES
            ($1, $2, $3, $4, $5)
        RETURNING id_popup
    `, [
        dados.nome,
        dados.id_localizacao,
        dados.dataInicio,
        dados.dataFim,
        dados.estado
    ]);

    return resultado.rows[0];

};


// 4. ATUALIZAR UMA POP-UP STORE
exports.update = async (id, dados) => {

    const resultado = await db.query(`
        UPDATE popup_store
        SET
            nome = $1,
            id_localizacao = $2,
            data_inicio = $3,
            data_fim = $4,
            estado = $5
        WHERE id_popup = $6
        RETURNING id_popup
    `, [
        dados.nome,
        dados.id_localizacao,
        dados.dataInicio,
        dados.dataFim,
        dados.estado,
        id
    ]);

    return resultado.rows[0];

};


// 5. ELIMINAR UMA POP-UP STORE
exports.remove = async (id) => {

    const resultado = await db.query(`
        DELETE FROM popup_store
        WHERE id_popup = $1
        RETURNING id_popup
    `, [id]);

    return resultado.rows[0];

};



