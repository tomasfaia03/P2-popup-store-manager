const express = require('express');

const router = express.Router();

const categoriaController = require('../controllers/categoria.controller');

// Listar todas as categorias
router.get('/', categoriaController.index);

// Apresentar formulário de criação
router.get('/novo', categoriaController.novo);

// Criar uma categoria
router.post('/', categoriaController.criar);

// Apresentar formulário de edição
router.get('/:id/editar', categoriaController.editar);

// Atualizar uma categoria
router.post('/:id/editar', categoriaController.atualizar);

// Eliminar uma categoria
router.post('/:id/eliminar', categoriaController.eliminar);

module.exports = router;
