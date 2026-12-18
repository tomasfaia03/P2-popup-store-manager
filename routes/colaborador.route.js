const express = require('express');

const router = express.Router();

const colaboradorController = require(
    '../controllers/colaborador.controller'
);


// 1. LISTAR TODOS OS COLABORADORES
router.get('/', colaboradorController.index);


// 2. APRESENTAR O FORMULÁRIO DE NOVO COLABORADOR
router.get('/novo', colaboradorController.novo);


// 3. CRIAR UM NOVO COLABORADOR
router.post('/', colaboradorController.criar);


// 4. APRESENTAR O FORMULÁRIO DE ASSOCIAÇÃO
router.get(
    '/:id/associar',
    colaboradorController.novaAssociacao
);


// 5. GUARDAR A ASSOCIAÇÃO À POP-UP STORE
router.post(
    '/:id/associar',
    colaboradorController.criarAssociacao
);


// 6. APRESENTAR O FORMULÁRIO DE EDIÇÃO
router.get(
    '/:id/editar',
    colaboradorController.editar
);


// 7. GUARDAR AS ALTERAÇÕES DO COLABORADOR
router.post(
    '/:id/editar',
    colaboradorController.atualizar
);


// 8. ATIVAR OU DESATIVAR UM COLABORADOR
router.post(
    '/:id/estado',
    colaboradorController.alterarEstado
);


// 9. CONSULTAR OS DETALHES DE UM COLABORADOR
router.get(
    '/:id/detalhe',
    colaboradorController.detalhe
);


module.exports = router;
