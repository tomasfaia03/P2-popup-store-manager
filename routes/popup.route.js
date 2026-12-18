
const express = require('express');

const router = express.Router();

const popupController = require('../controllers/popup.controller');

// Listar eventos
router.get('/', popupController.index);

// Apresentar formulário de criação
router.get('/novo', popupController.novo);

// Apresentar formulário de edição
router.get('/:id/editar', popupController.editar);

// Receber dados de criação
router.post('/', popupController.criar);

// Receber dados de atualização
router.post('/:id/editar', popupController.atualizar);

// Eliminar uma Pop-up Store
router.post('/:id/eliminar', popupController.eliminar);


module.exports = router;

