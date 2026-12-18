const db = require('./db');

// 1. CONSULTAR TODAS AS LOCALIZAÇÕES
exports.findAll = async () => {

    const resultado = await db.query(`
        SELECT
            id_localizacao,
            nome,
            morada,
            cidade
        FROM localizacao
        ORDER BY cidade, nome
    `);

    return resultado.rows;

};


// 2. CRIAR UMA NOVA LOCALIZAÇÃO
exports.create = async (dados) => {

    const resultado = await db.query(`
        INSERT INTO localizacao
            (nome, morada, cidade)
        VALUES
            ($1, $2, $3)
        RETURNING id_localizacao
    `, [
        dados.nome,
        dados.morada,
        dados.cidade
    ]);

    return resultado.rows[0];

};


// 3. CONSULTAR UMA LOCALIZAÇÃO PELO ID
exports.findById = async (id) => {

    const resultado = await db.query(`
        SELECT
            id_localizacao,
            nome,
            morada,
            cidade
        FROM localizacao
        WHERE id_localizacao = $1
    `, [id]);

    return resultado.rows[0];

};


// 4. ATUALIZAR UMA LOCALIZAÇÃO
exports.update = async (id, dados) => {

    const resultado = await db.query(`
        UPDATE localizacao
        SET
            nome = $1,
            morada = $2,
            cidade = $3
        WHERE id_localizacao = $4
        RETURNING id_localizacao
    `, [
        dados.nome,
        dados.morada,
        dados.cidade,
        id
    ]);

    return resultado.rows[0];

};


// 5. ELIMINAR UMA LOCALIZAÇÃO
exports.remove = async (id) => {

    const resultado = await db.query(`
        DELETE FROM localizacao
        WHERE id_localizacao = $1
        RETURNING id_localizacao
    `, [id]);

    return resultado.rows[0];

};




