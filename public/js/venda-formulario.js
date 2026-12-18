document.addEventListener('DOMContentLoaded', () => {

    // Elementos do formulário
    const popupSelect = document.getElementById('id_popup');
    const stockSelect = document.getElementById('id_stock');
    const quantidadeInput = document.getElementById('quantidade');
    const totalEstimado = document.getElementById('total-estimado');
    const botaoRegistar = document.querySelector(
        'button[type="submit"]'
);


    // Guardar as variantes disponíveis
    let stocksDisponiveis = [];

    // Formatar valores em euros
    const formatarEuro = (valor) => {
        return valor.toLocaleString('pt-PT', {
            style: 'currency',
            currency: 'EUR'
        });
    };


    // Atualizar o total estimado
    function atualizarTotal() {

        const idStock = Number(stockSelect.value);
        const quantidade = Number(quantidadeInput.value);

        const stock = stocksDisponiveis.find(
        item => Number(item.id_stock) === idStock
        );

        // Verificar se existe um produto válido e stock suficiente
        const quantidadeValida =
            stock &&
            Number.isSafeInteger(quantidade) &&
            quantidade > 0 &&
            quantidade <= Number(stock.quantidade);

        // Impedir o registo quando os dados não são válidos
        botaoRegistar.disabled = !quantidadeValida;

        if (!quantidadeValida) {
            totalEstimado.textContent = formatarEuro(0);
            return;
        }

        // Calcular o total estimado
        const preco = Number(stock.preco_base);

        totalEstimado.textContent = formatarEuro(
            preco * quantidade
        );

    }


    // Consultar as variantes da Pop-up selecionada
    async function carregarStocks() {

        const idPopup = popupSelect.value;

        // Limpar as opções anteriores
        stockSelect.innerHTML = '';
        stocksDisponiveis = [];
        atualizarTotal();

        if (!idPopup) {
            stockSelect.add(
                new Option('Seleciona primeiro uma Pop-up Store', '')
            );
            return;
        }

        stockSelect.add(
            new Option('A carregar variantes...', '')
        );

        try {

            const resposta = await fetch(
                `/vendas/stock-disponivel/${encodeURIComponent(idPopup)}`
            );

            if (!resposta.ok) {
                throw new Error('Erro ao consultar stock disponível.');
            }

            const stocks = await resposta.json();

            stocksDisponiveis = stocks;
            stockSelect.innerHTML = '';

            if (stocks.length === 0) {

                stockSelect.add(
                    new Option('Não existem variantes com stock disponível', '')
                );

                return;
            }

            stockSelect.add(
                new Option('Seleciona um produto e variante', '')
            );

            stocks.forEach(stock => {

                const texto =
                    `${stock.produto} — ${stock.tamanho} — ${stock.cor} ` +
                    `(${stock.sku}) — ${stock.quantidade} unidades`;

                stockSelect.add(
                    new Option(texto, stock.id_stock)
                );

            });

        } catch (erro) {

            console.error('Erro ao carregar variantes:', erro);

            stockSelect.innerHTML = '';
            stockSelect.add(
                new Option('Erro ao carregar variantes', '')
            );

        }

    }

    // Quando selecionamos uma Pop-up
    popupSelect.addEventListener('change', carregarStocks);

    // Quando selecionamos uma variante
    stockSelect.addEventListener('change', atualizarTotal);

    // Quando alteramos a quantidade
    quantidadeInput.addEventListener('input', atualizarTotal);

    // Carregar automaticamente se já existir uma Pop-up selecionada
    carregarStocks();

});
