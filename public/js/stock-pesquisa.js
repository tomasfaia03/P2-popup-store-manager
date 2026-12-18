document.addEventListener('DOMContentLoaded', () => {

    // 1. OBTER OS ELEMENTOS DE PESQUISA, FILTRO E CONTADOR
    const pesquisaInput = document.getElementById('pesquisa-stock');
    const filtroEstado = document.getElementById('filtro-estado-stock');
    const contadorStock = document.getElementById('contador-stock');

    // Confirmar que os elementos necessários existem
    if (!pesquisaInput || !filtroEstado) {
        return;
    }


    // 2. OBTER A TABELA DO STOCK GLOBAL
    const tabela = document.querySelector('.table-responsive table');

    if (!tabela) {
        return;
    }

    const corpoTabela = tabela.querySelector('tbody');

    if (!corpoTabela) {
        return;
    }

    // Obter apenas as linhas com registos de stock
    // Ignorar as linhas informativas que têm colspan
    const linhas = Array.from(
        corpoTabela.querySelectorAll('tr')
    ).filter(linha => !linha.querySelector('td[colspan]'));


    // 3. CRIAR A MENSAGEM DE AUSÊNCIA DE RESULTADOS
    const linhaSemResultados = document.createElement('tr');

    linhaSemResultados.innerHTML = `
        <td colspan="7" class="text-center text-muted py-4">
            Nenhum resultado encontrado para a pesquisa
            ou filtro selecionado.
        </td>
    `;

    // A mensagem começa escondida
    linhaSemResultados.style.display = 'none';

    // Acrescentar a mensagem ao corpo da tabela
    corpoTabela.appendChild(linhaSemResultados);


    // 4. FUNÇÃO DE PESQUISA E FILTRO
    function filtrarStock() {

        // Obter o texto introduzido pelo utilizador
        const pesquisa = pesquisaInput.value
            .trim()
            .toLocaleLowerCase('pt-PT');

        // Obter o estado selecionado
        const estadoSelecionado = filtroEstado.value;

        // Contador de registos visíveis
        let totalVisiveis = 0;

        // Percorrer todas as linhas de stock
        linhas.forEach(linha => {

            // Obter o texto completo da linha
            const textoLinha = linha.textContent
                .toLocaleLowerCase('pt-PT');

            // Verificar se corresponde à pesquisa
            const correspondePesquisa = textoLinha.includes(pesquisa);

            // A quantidade está na quinta coluna da tabela
            const quantidade = Number(
                linha.cells[4].textContent.trim()
            );

            // Determinar o estado do stock
            let estadoStock;

            if (quantidade === 0) {

                estadoStock = 'esgotado';

            } else if (quantidade <= 5) {

                estadoStock = 'baixo';

            } else {

                estadoStock = 'disponivel';

            }

            // Verificar se corresponde ao estado selecionado
            const correspondeEstado =
                estadoSelecionado === 'todos' ||
                estadoSelecionado === estadoStock;

            // A linha só aparece se cumprir ambas as condições
            const mostrarLinha =
                correspondePesquisa && correspondeEstado;

            // Mostrar ou ocultar a linha
            linha.style.display = mostrarLinha ? '' : 'none';

            // Contar os registos visíveis
            if (mostrarLinha) {
                totalVisiveis++;
            }

        });


        // 5. MOSTRAR A MENSAGEM QUANDO NÃO EXISTEM RESULTADOS
        linhaSemResultados.style.display =
            totalVisiveis === 0 ? '' : 'none';


        // 6. ATUALIZAR O CONTADOR DE RESULTADOS
        if (contadorStock) {

            contadorStock.textContent =
                totalVisiveis === 1
                    ? '1 registo'
                    : `${totalVisiveis} registos`;

        }

    }


    // 7. PESQUISAR QUANDO O UTILIZADOR ESCREVE
    pesquisaInput.addEventListener('input', filtrarStock);


    // 8. FILTRAR QUANDO O ESTADO É ALTERADO
    filtroEstado.addEventListener('change', filtrarStock);


    // 9. APLICAR OS FILTROS AO CARREGAR A PÁGINA
    filtrarStock();

});
