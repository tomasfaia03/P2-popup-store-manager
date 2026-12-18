const db = require('./db');

// 1. CONSULTAR TODAS AS CATEGORIAS
exports.findAll = async () => {

    const resultado = await db.query(`
        SELECT
            id_categoria,
            nome
        FROM categoria
        ORDER BY nome
    `);

    return resultado.rows;

};


// 2. CRIAR UMA NOVA CATEGORIA
exports.create = async (dados) => {

    const resultado = await db.query(`
        INSERT INTO categoria (nome)
        VALUES ($1)
        RETURNING id_categoria
    `, [
        dados.nome
    ]);

    return resultado.rows[0];

};


// 3. PROCURAR UMA CATEGORIA PELO ID
exports.findById = async (id) => {

    const resultado = await db.query(`
        SELECT
            id_categoria,
            nome
        FROM categoria
        WHERE id_categoria = $1
    `, [id]);

    return resultado.rows[0];

};


// 4. ATUALIZAR UMA CATEGORIA
exports.update = async (id, dados) => {

    const resultado = await db.query(`
        UPDATE categoria
        SET nome = $1
        WHERE id_categoria = $2
        RETURNING id_categoria
    `, [
        dados.nome,
        id
    ]);

    return resultado.rows[0];

};


// 5. ELIMINAR UMA CATEGORIA
exports.remove = async (id) => {

    const resultado = await db.query(`
        DELETE FROM categoria
        WHERE id_categoria = $1
        RETURNING id_categoria
    `, [id]);

    return resultado.rows[0];

};



