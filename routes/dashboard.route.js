const express = require('express');

const router = express.Router();

// Importar o controller
const dashboardController = require('../controllers/dashboard.controller');
router.get('/dashboard', dashboardController.index);


// Rota da página inicial
router.get('/', dashboardController.index);

module.exports = router;

