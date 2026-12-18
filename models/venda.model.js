const db = require('./db');


// 1. LISTAR TODAS AS VENDAS
exports.findAll = async () => {

    const resultado = await db.query(`
        SELECT
            v.id_venda,
            v.id_popup,
            p.nome AS popup,
            v.data_venda,
            v.total,
            v.estado

        FROM venda v

        INNER JOIN popup_store p
            ON v.id_popup = p.id_popup

        ORDER BY
            v.data_venda DESC,
            v.id_venda DESC
    `);

    return resultado.rows;

};


// 2. REGISTAR UMA VENDA COM TRANSAÇÃO
exports.registarVenda = async (idPopup, idStock, quantidade) => {

    // Obter uma ligação exclusiva do Pool
    const client = await db.connect();

    try {

        // Iniciar a transação
        await client.query('BEGIN');

        // 1. Consultar e bloquear o stock selecionado
        const resultadoStock = await client.query(`
            SELECT
                s.id_stock,
                s.id_popup,
                s.quantidade,
                p.preco_base,
                p.ativo

            FROM stock s

            INNER JOIN produto_variante v
                ON s.id_variante = v.id_variante

            INNER JOIN produto p
                ON v.id_produto = p.id_produto

            WHERE s.id_stock = $1
              AND s.id_popup = $2

            FOR UPDATE OF s
        `, [idStock, idPopup]);

        // Confirmar que o stock pertence à Pop-up
        if (resultadoStock.rows.length === 0) {
            throw new Error(
                'O stock selecionado não pertence a esta Pop-up Store.'
            );
        }

        const stock = resultadoStock.rows[0];

        // Confirmar que o produto está ativo
        if (!stock.ativo) {
            throw new Error(
                'Não é possível vender um produto inativo.'
            );
        }

        // Confirmar a disponibilidade
        if (Number(stock.quantidade) < quantidade) {
            throw new Error(
                'Stock insuficiente para realizar a venda.'
            );
        }

        // 2. Criar a venda
        // O total é calculado no PostgreSQL
        const resultadoVenda = await client.query(`
            INSERT INTO venda (
                id_popup,
                data_venda,
                total,
                estado
            )
            VALUES (
                $1,
                CURRENT_TIMESTAMP,
                $2::numeric * $3::integer,
                'Concluída'
            )
            RETURNING id_venda, total
        `, [
            idPopup,
            stock.preco_base,
            quantidade
        ]);

        const venda = resultadoVenda.rows[0];

        // 3. Registar o detalhe da venda
        const resultadoDetalhe = await client.query(`
            INSERT INTO detalhe_venda (
                id_venda,
                id_popup,
                id_stock,
                quantidade,
                preco_unitario
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id_detalhe
        `, [
            venda.id_venda,
            idPopup,
            idStock,
            quantidade,
            stock.preco_base
        ]);

        const idDetalhe = resultadoDetalhe.rows[0].id_detalhe;

        // 4. Descontar as unidades vendidas
        const resultadoAtualizacao = await client.query(`
            UPDATE stock
            SET quantidade = quantidade - $1
            WHERE id_stock = $2
              AND id_popup = $3
              AND quantidade >= $1
            RETURNING quantidade
        `, [
            quantidade,
            idStock,
            idPopup
        ]);

        if (resultadoAtualizacao.rows.length === 0) {
            throw new Error(
                'Stock insuficiente para realizar a venda.'
            );
        }

        // 5. Registar o movimento de stock
        await client.query(`
            INSERT INTO movimento_stock (
                id_stock,
                id_detalhe,
                tipo,
                quantidade,
                data_movimento,
                observacao
            )
            VALUES (
                $1,
                $2,
                'Venda',
                $3,
                CURRENT_TIMESTAMP,
                $4
            )
        `, [
            idStock,
            idDetalhe,
            -quantidade,
            `Venda #${venda.id_venda}`
        ]);

        // 6. Confirmar todas as alterações
        await client.query('COMMIT');

        return venda;

    } catch (erro) {

        // Anular a transação se alguma operação falhar
        await client.query('ROLLBACK');

        throw erro;

    } finally {

        // Devolver a ligação ao Pool
        client.release();

    }

};


// 3. CONSULTAR UMA VENDA PELO ID
exports.findById = async (idVenda) => {

    const resultado = await db.query(`
        SELECT
            v.id_venda,
            v.id_popup,
            p.nome AS popup,
            v.data_venda,
            v.total,
            v.estado

        FROM venda v

        INNER JOIN popup_store p
            ON v.id_popup = p.id_popup

        WHERE v.id_venda = $1
    `, [idVenda]);

    return resultado.rows[0];

};


// 4. CONSULTAR OS DETALHES DE UMA VENDA
exports.findDetalhes = async (idVenda) => {

    const resultado = await db.query(`
        SELECT
            d.id_detalhe,
            d.id_venda,
            d.id_popup,
            d.id_stock,
            d.quantidade,
            d.preco_unitario,

            (d.quantidade * d.preco_unitario) AS subtotal,

            p.nome AS produto,
            v.sku,
            v.tamanho,
            v.cor

        FROM detalhe_venda d

        INNER JOIN stock s
            ON d.id_stock = s.id_stock
           AND d.id_popup = s.id_popup

        INNER JOIN produto_variante v
            ON s.id_variante = v.id_variante

        INNER JOIN produto p
            ON v.id_produto = p.id_produto

        WHERE d.id_venda = $1

        ORDER BY d.id_detalhe
    `, [idVenda]);

    return resultado.rows;

};



