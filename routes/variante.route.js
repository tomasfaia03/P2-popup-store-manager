const express = require('express');

const router = express.Router();

const varianteController = require('../controllers/variante.controller');

// Listar as variantes de um produto
router.get('/:idProduto/variantes', varianteController.index);

// Apresentar formulário de criação
router.get('/:idProduto/variantes/novo', varianteController.novo);

// Criar uma variante
router.post('/:idProduto/variantes', varianteController.criar);

// Apresentar formulário de edição
router.get(
    '/:idProduto/variantes/:idVariante/editar',
    varianteController.editar
);

// Atualizar uma variante
router.post(
    '/:idProduto/variantes/:idVariante/editar',
    varianteController.atualizar
);

module.exports = router;
