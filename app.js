require('dotenv').config();

const express = require('express');
const path = require('path');

const app = express();


// 1. IMPORTAR AS ROTAS
const dashboardRoutes = require('./routes/dashboard.route');
const popupRoutes = require('./routes/popup.route');
const localizacaoRoutes = require('./routes/localizacao.route');
const categoriaRoutes = require('./routes/categoria.route');
const produtoRoutes = require('./routes/produto.route');
const varianteRoutes = require('./routes/variante.route');
const stockRoutes = require('./routes/stock.route');
const vendaRoutes = require('./routes/venda.route');
const stockGlobalRoutes = require('./routes/stock-global.route');
const colaboradorRoutes = require('./routes/colaborador.route');
const authRoutes = require('./routes/auth.route');





// 2. CONFIGURAR O EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 3. CONFIGURAR OS FICHEIROS ESTÁTICOS
app.use(
    '/static',
    express.static(path.join(__dirname, 'public'))
);

// Bootstrap
app.use(
    '/bootstrap',
    express.static(
        path.join(__dirname, 'node_modules/bootstrap/dist')
    )
);



// 4. CONFIGURAR OS FORMULÁRIOS
app.use(express.urlencoded({
    extended: true
}));

app.use(express.json());

// 5. CONFIGURAÇÃO DAS VIEWS
// Compatibilidade com as páginas EJS existentes.
// Não existe autenticação nem sessão.
app.use((req, res, next) => {

    res.locals.utilizadorAtual = null;

    next();

});



// 6. REGISTAR AS ROTAS
// Landing Page demonstrativa
app.use('/', authRoutes);

// Dashboard
app.use('/', dashboardRoutes);

// Pop-up Stores
app.use('/popups', popupRoutes);

// Localizações
app.use('/localizacoes', localizacaoRoutes);

// Categorias
app.use('/categorias', categoriaRoutes);
// Produtos
app.use('/produtos', produtoRoutes);

// Variantes de produtos
app.use('/produtos', varianteRoutes);
// Gestão de stock por Pop-up Store
app.use('/popups', stockRoutes);
// Stock Global
app.use('/stock', stockGlobalRoutes);
// Vendas
app.use('/vendas', vendaRoutes);
// Colaboradores
app.use('/colaboradores', colaboradorRoutes);




// 7. INICIAR O SERVIDOR
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(
        `Servidor a funcionar em http://localhost:${PORT}`
    );

});
