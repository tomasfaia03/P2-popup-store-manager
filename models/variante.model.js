const db = require('./db');

// 1. LISTAR AS VARIANTES DE UM PRODUTO
exports.findByProduto = async (idProduto) => {

    const resultado = await db.query(`
        SELECT
            v.id_variante,
            v.id_produto,
            v.sku,
            v.tamanho,
            v.cor,
            p.nome AS produto
        FROM produto_variante v
        INNER JOIN produto p
            ON v.id_produto = p.id_produto
        WHERE v.id_produto = $1
        ORDER BY v.tamanho, v.cor
    `, [idProduto]);

    return resultado.rows;

};


// 2. CRIAR UMA NOVA VARIANTE
exports.create = async (dados) => {

    const resultado = await db.query(`
        INSERT INTO produto_variante (
            id_produto,
            sku,
            tamanho,
            cor
        )
        VALUES ($1, $2, $3, $4)
        RETURNING id_variante
    `, [
        dados.id_produto,
        dados.sku,
        dados.tamanho,
        dados.cor
    ]);

    return resultado.rows[0];

};


// 3. PROCURAR UMA VARIANTE PELO ID
exports.findById = async (idVariante, idProduto) => {

    const resultado = await db.query(`
        SELECT
            id_variante,
            id_produto,
            sku,
            tamanho,
            cor
        FROM produto_variante
        WHERE id_variante = $1
          AND id_produto = $2
    `, [
        idVariante,
        idProduto
    ]);

    return resultado.rows[0];

};


// 4. ATUALIZAR UMA VARIANTE
exports.update = async (idVariante, idProduto, dados) => {

    const resultado = await db.query(`
        UPDATE produto_variante
        SET
            sku = $1,
            tamanho = $2,
            cor = $3
        WHERE id_variante = $4
          AND id_produto = $5
        RETURNING id_variante
    `, [
        dados.sku,
        dados.tamanho,
        dados.cor,
        idVariante,
        idProduto
    ]);

    return resultado.rows[0];

};


// 5. LISTAR TODAS AS VARIANTES
exports.findAll = async () => {

    const resultado = await db.query(`
        SELECT
            v.id_variante,
            v.id_produto,
            v.sku,
            v.tamanho,
            v.cor,
            p.nome AS produto

        FROM produto_variante v

        INNER JOIN produto p
            ON v.id_produto = p.id_produto

        WHERE p.ativo = TRUE

        ORDER BY p.nome, v.tamanho, v.cor
    `);

    return resultado.rows;

};



