const express = require('express');

const router = express.Router();

const vendaController = require('../controllers/venda.controller');

// Listar todas as vendas
router.get('/', vendaController.index);

// Apresentar formulário de nova venda
router.get('/novo', vendaController.novo);

// Registar uma nova venda
router.post('/', vendaController.criar);

// Consultar os detalhes de uma venda
router.get('/:id/detalhe', vendaController.detalhe);

// Consultar as variantes com stock disponível numa Pop-up
router.get(
    '/stock-disponivel/:idPopup',
    vendaController.stockDisponivel
);


module.exports = router;
