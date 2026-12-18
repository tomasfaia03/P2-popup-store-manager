const express = require('express');

const router = express.Router();


// 1. PÁGINA INICIAL — LANDING PAGE
router.get('/', (req, res) => {

    res.render('login');

});


// LANDING PAGE
router.get('/login', (req, res) => {

    res.redirect('/');

});


//entrar na aplicação
router.get('/entrar', (req, res) => {

    res.redirect('/dashboard');

});


module.exports = router;
