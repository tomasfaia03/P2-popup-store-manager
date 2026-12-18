const dataInicio = document.getElementById('dataInicio');
const dataFim = document.getElementById('dataFim');

dataInicio.addEventListener('change', () => {

    // A data de fim não pode ser anterior à data de início
    dataFim.min = dataInicio.value;

    // Limpar a data de fim caso seja anterior
    if (dataFim.value && dataFim.value < dataInicio.value) {
        dataFim.value = '';
    }

});
