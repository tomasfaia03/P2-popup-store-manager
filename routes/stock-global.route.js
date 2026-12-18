const express = require('express');

const router = express.Router();

const stockGlobalController = require(
    '../controllers/stock-global.controller'
);

// CONSULTAR O STOCK GLOBAL
router.get('/', stockGlobalController.index);

module.exports = router;
