const db = require('./db');

// 1. LISTAR TODOS OS PRODUTOS
exports.findAll = async () => {

    const resultado = await db.query(`
        SELECT
            p.id_produto,
            p.nome,
            p.descricao,
            p.preco_base,
            p.ativo,
            p.id_categoria,
            c.nome AS categoria
        FROM produto p
        INNER JOIN categoria c
            ON p.id_categoria = c.id_categoria
        ORDER BY p.id_produto DESC
    `);

    return resultado.rows;

};


// 2. CRIAR UM NOVO PRODUTO
exports.create = async (dados) => {

    const resultado = await db.query(`
        INSERT INTO produto (
            id_categoria,
            nome,
            descricao,
            preco_base,
            ativo
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id_produto
    `, [
        dados.id_categoria,
        dados.nome,
        dados.descricao,
        dados.preco_base,
        dados.ativo
    ]);

    return resultado.rows[0];

};


// 3. PROCURAR UM PRODUTO PELO ID
exports.findById = async (id) => {

    const resultado = await db.query(`
        SELECT
            id_produto,
            id_categoria,
            nome,
            descricao,
            preco_base,
            ativo
        FROM produto
        WHERE id_produto = $1
    `, [id]);

    return resultado.rows[0];

};


// 4. ATUALIZAR UM PRODUTO
exports.update = async (id, dados) => {

    const resultado = await db.query(`
        UPDATE produto
        SET
            id_categoria = $1,
            nome = $2,
            descricao = $3,
            preco_base = $4,
            ativo = $5
        WHERE id_produto = $6
        RETURNING id_produto
    `, [
        dados.id_categoria,
        dados.nome,
        dados.descricao,
        dados.preco_base,
        dados.ativo,
        id
    ]);

    return resultado.rows[0];

};

// 5. DESATIVAR UM PRODUTO
exports.deactivate = async (id) => {

    const resultado = await db.query(`
        UPDATE produto
        SET ativo = FALSE
        WHERE id_produto = $1
        RETURNING id_produto
    `, [id]);

    return resultado.rows[0];

};




