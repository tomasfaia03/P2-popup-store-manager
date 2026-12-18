// Selecionar o campo de pesquisa e a tabela
const pesquisa = document.getElementById('pesquisaPopups');
const tabela = document.getElementById('tabelaPopups');

// Detetar quando o utilizador escreve
pesquisa.addEventListener('input', () => {

    // Obter o texto pesquisado
    const texto = pesquisa.value.toLowerCase();

    // Obter as linhas do corpo da tabela
    const linhas = tabela.querySelectorAll('tbody tr');

    // Percorrer todas as linhas
    linhas.forEach(linha => {

        // Obter o nome e a localização
        const nome = linha.cells[0].textContent.toLowerCase();
        const localizacao = linha.cells[1].textContent.toLowerCase();

        // Verificar se algum campo corresponde à pesquisa
        if (nome.includes(texto) || localizacao.includes(texto)) {
            linha.style.display = '';
        } else {
            linha.style.display = 'none';
        }

    });

});
