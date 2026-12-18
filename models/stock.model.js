const db = require('./db');


// 1. LISTAR O STOCK DE UMA POP-UP STORE
exports.findByPopup = async (idPopup) => {

    const resultado = await db.query(`
        SELECT
            s.id_stock,
            s.id_popup,
            s.id_variante,
            s.quantidade,

            p.nome AS produto,
            v.sku,
            v.tamanho,
            v.cor

        FROM stock s

        INNER JOIN produto_variante v
            ON s.id_variante = v.id_variante

        INNER JOIN produto p
            ON v.id_produto = p.id_produto

        WHERE s.id_popup = $1

        ORDER BY p.nome, v.tamanho, v.cor
    `, [idPopup]);

    return resultado.rows;

};


// 2. REGISTAR UMA ENTRADA DE STOCK
exports.registarEntrada = async (idPopup, idVariante, quantidade) => {

    // Obter uma ligação exclusiva do Pool
    const client = await db.connect();

    try {

        // Iniciar a transação
        await client.query('BEGIN');

        // Confirmar que a variante pertence a um produto ativo
        const verificacao = await client.query(`
            SELECT v.id_variante
            FROM produto_variante v
            INNER JOIN produto p
                ON v.id_produto = p.id_produto
            WHERE v.id_variante = $1
              AND p.ativo = TRUE
        `, [idVariante]);

        if (verificacao.rows.length === 0) {
            throw new Error(
                'A variante não existe ou pertence a um produto inativo.'
            );
        }

        // Criar ou aumentar o stock da variante nesta Pop-up
        const resultadoStock = await client.query(`
            INSERT INTO stock (
                id_popup,
                id_variante,
                quantidade
            )
            VALUES ($1, $2, $3)

            ON CONFLICT (id_popup, id_variante)
            DO UPDATE SET
                quantidade = stock.quantidade + EXCLUDED.quantidade

            RETURNING id_stock
        `, [
            idPopup,
            idVariante,
            quantidade
        ]);

        const idStock = resultadoStock.rows[0].id_stock;

        // Registar o movimento de entrada
        await client.query(`
            INSERT INTO movimento_stock (
                id_stock,
                tipo,
                quantidade,
                data_movimento,
                observacao
            )
            VALUES ($1, $2, $3, CURRENT_TIMESTAMP, $4)
        `, [
            idStock,
            'Entrada',
            quantidade,
            'Entrada de stock registada na aplicação'
        ]);

        // Guardar as duas operações
        await client.query('COMMIT');

        return {
            id_stock: idStock,
            quantidade_adicionada: quantidade
        };

    } catch (erro) {

        // Anular todas as alterações em caso de erro
        await client.query('ROLLBACK');

        throw erro;

    } finally {

        // Devolver a ligação ao Pool
        client.release();

    }

};


// 3. LISTAR O HISTÓRICO DE MOVIMENTOS DE UMA POP-UP
exports.findMovimentosByPopup = async (idPopup) => {

    const resultado = await db.query(`
        SELECT
            m.id_movimento,
            m.tipo,
            m.quantidade,
            m.data_movimento,
            m.observacao,

            p.nome AS produto,
            v.sku,
            v.tamanho,
            v.cor

        FROM movimento_stock m

        INNER JOIN stock s
            ON m.id_stock = s.id_stock

        INNER JOIN produto_variante v
            ON s.id_variante = v.id_variante

        INNER JOIN produto p
            ON v.id_produto = p.id_produto

        WHERE s.id_popup = $1

        ORDER BY
            m.data_movimento DESC,
            m.id_movimento DESC
    `, [idPopup]);

    return resultado.rows;

};


// 4. LISTAR AS VARIANTES DISPONÍVEIS PARA VENDA
exports.findDisponiveisByPopup = async (idPopup) => {

    const resultado = await db.query(`
        SELECT
            s.id_stock,
            s.id_popup,
            s.quantidade,

            p.nome AS produto,
            p.preco_base,

            v.id_variante,
            v.sku,
            v.tamanho,
            v.cor

        FROM stock s

        INNER JOIN produto_variante v
            ON s.id_variante = v.id_variante

        INNER JOIN produto p
            ON v.id_produto = p.id_produto

        WHERE s.id_popup = $1
          AND s.quantidade > 0
          AND p.ativo = TRUE

        ORDER BY
            p.nome,
            v.tamanho,
            v.cor
    `, [idPopup]);

    return resultado.rows;

};


// CONSULTAR O STOCK GLOBAL DE TODAS AS POP-UP STORES
exports.findAll = async () => {

    const resultado = await db.query(`
        SELECT
            s.id_stock,
            s.id_popup,
            ps.nome AS popup,

            p.id_produto,
            p.nome AS produto,
            p.ativo,

            pv.id_variante,
            pv.sku,
            pv.tamanho,
            pv.cor,

            s.quantidade

        FROM stock s

        INNER JOIN popup_store ps
            ON s.id_popup = ps.id_popup

        INNER JOIN produto_variante pv
            ON s.id_variante = pv.id_variante

        INNER JOIN produto p
            ON pv.id_produto = p.id_produto

        ORDER BY
            ps.nome,
            p.nome,
            pv.tamanho,
            pv.cor
    `);

    return resultado.rows;

};




