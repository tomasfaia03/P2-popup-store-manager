
const express = require('express');

const router = express.Router();

const produtoController = require('../controllers/produto.controller');

// Listar todos os produtos
router.get('/', produtoController.index);

// Apresentar formulário de criação
router.get('/novo', produtoController.novo);

// Criar um produto
router.post('/', produtoController.criar);

// Apresentar formulário de edição
router.get('/:id/editar', produtoController.editar);

// Atualizar um produto
router.post('/:id/editar', produtoController.atualizar);

// Eliminar um produto
router.post('/:id/eliminar', produtoController.eliminar);

// Desativar um produto sem o eliminar da base de dados
router.post('/:id/desativar', produtoController.desativar);


module.exports = router;
