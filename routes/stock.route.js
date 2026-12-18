const express = require('express');

const router = express.Router();

const stockController = require('../controllers/stock.controller');

// Listar o stock de uma Pop-up Store
router.get('/:idPopup/stock', stockController.index);

// Apresentar formulário de entrada de stock
router.get('/:idPopup/stock/novo', stockController.novo);

// Registar uma entrada de stock
router.post('/:idPopup/stock', stockController.criar);

module.exports = router;
