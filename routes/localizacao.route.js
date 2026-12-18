const express = require('express');

const router = express.Router();

const localizacaoController = require('../controllers/localizacao.controller');

// Listar todas as localizações
router.get('/', localizacaoController.index);

// Apresentar formulário de criação
router.get('/novo', localizacaoController.novo);

// Criar uma localização
router.post('/', localizacaoController.criar);

// Apresentar formulário de edição
router.get('/:id/editar', localizacaoController.editar);

// Atualizar uma localização
router.post('/:id/editar', localizacaoController.atualizar);

// Eliminar uma localização
router.post('/:id/eliminar', localizacaoController.eliminar);

module.exports = router;
