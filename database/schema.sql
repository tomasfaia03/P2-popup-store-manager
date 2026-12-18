-- 1. TABELA LOCALIZACAO
CREATE TABLE localizacao (

    id_localizacao INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    nome VARCHAR(120) NOT NULL,

    morada VARCHAR(200) NOT NULL,

    cidade VARCHAR(100) NOT NULL

);


-- 2. TABELA CATEGORIA
CREATE TABLE categoria (

    id_categoria INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    nome VARCHAR(100) NOT NULL UNIQUE

);



-- 3. TABELA POPUP_STORE
CREATE TABLE popup_store (

    id_popup INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    nome VARCHAR(150) NOT NULL,

    id_localizacao INTEGER NOT NULL,

    data_inicio DATE NOT NULL,

    data_fim DATE NOT NULL,

    estado VARCHAR(20) NOT NULL DEFAULT 'Planeada',

    CONSTRAINT fk_popup_localizacao
        FOREIGN KEY (id_localizacao)
        REFERENCES localizacao(id_localizacao),

    CONSTRAINT chk_popup_datas
        CHECK (data_fim >= data_inicio),

    CONSTRAINT chk_popup_estado
        CHECK (estado IN ('Planeada', 'Ativa', 'Concluída'))

);


-- 4. TABELA PRODUTO
CREATE TABLE produto (

    id_produto INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    id_categoria INTEGER NOT NULL,

    nome VARCHAR(150) NOT NULL,

    descricao TEXT,

    preco_base NUMERIC(10,2) NOT NULL,

    ativo BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_produto_categoria
        FOREIGN KEY (id_categoria)
        REFERENCES categoria(id_categoria),

    CONSTRAINT chk_produto_preco
        CHECK (preco_base >= 0)

);


-- 5. TABELA PRODUTO_VARIANTE
CREATE TABLE produto_variante (

    id_variante INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    id_produto INTEGER NOT NULL,

    sku VARCHAR(50) NOT NULL UNIQUE,

    tamanho VARCHAR(20) NOT NULL,

    cor VARCHAR(50) NOT NULL,

    CONSTRAINT fk_variante_produto
        FOREIGN KEY (id_produto)
        REFERENCES produto(id_produto),

    CONSTRAINT uq_produto_tamanho_cor
        UNIQUE (id_produto, tamanho, cor)

);


-- 6. TABELA STOCK
CREATE TABLE stock (

    id_stock INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    id_popup INTEGER NOT NULL,

    id_variante INTEGER NOT NULL,

    quantidade INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT fk_stock_popup
        FOREIGN KEY (id_popup)
        REFERENCES popup_store(id_popup),

    CONSTRAINT fk_stock_variante
        FOREIGN KEY (id_variante)
        REFERENCES produto_variante(id_variante),

    CONSTRAINT uq_stock_popup_variante
        UNIQUE (id_popup, id_variante),

    CONSTRAINT uq_stock_id_popup
        UNIQUE (id_stock, id_popup),

    CONSTRAINT chk_stock_quantidade
        CHECK (quantidade >= 0)

);


-- 7. TABELA VENDA
CREATE TABLE venda (

    id_venda INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    id_popup INTEGER NOT NULL,

    data_venda TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    total NUMERIC(10,2) NOT NULL DEFAULT 0,

    estado VARCHAR(20) NOT NULL DEFAULT 'Pendente',

    CONSTRAINT fk_venda_popup
        FOREIGN KEY (id_popup)
        REFERENCES popup_store(id_popup),

    CONSTRAINT uq_venda_id_popup
        UNIQUE (id_venda, id_popup),

    CONSTRAINT chk_venda_total
        CHECK (total >= 0),

    CONSTRAINT chk_venda_estado
        CHECK (estado IN ('Pendente', 'Concluída', 'Cancelada'))

);

-- 8. TABELA DETALHE_VENDA
CREATE TABLE detalhe_venda (

    id_detalhe INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    id_venda INTEGER NOT NULL,

    id_popup INTEGER NOT NULL,

    id_stock INTEGER NOT NULL,

    quantidade INTEGER NOT NULL,

    preco_unitario NUMERIC(10,2) NOT NULL,

    CONSTRAINT fk_detalhe_venda_popup
        FOREIGN KEY (id_venda, id_popup)
        REFERENCES venda(id_venda, id_popup),

    CONSTRAINT fk_detalhe_stock_popup
        FOREIGN KEY (id_stock, id_popup)
        REFERENCES stock(id_stock, id_popup),

    CONSTRAINT chk_detalhe_quantidade
        CHECK (quantidade > 0),

    CONSTRAINT chk_detalhe_preco
        CHECK (preco_unitario >= 0)

);

-- 9. TABELA MOVIMENTO_STOCK
CREATE TABLE movimento_stock (

    id_movimento INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    id_stock INTEGER NOT NULL,

    id_detalhe INTEGER,

    tipo VARCHAR(20) NOT NULL,

    quantidade INTEGER NOT NULL,

    data_movimento TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    observacao TEXT,

    CONSTRAINT fk_movimento_stock
        FOREIGN KEY (id_stock)
        REFERENCES stock(id_stock),

    CONSTRAINT fk_movimento_detalhe
        FOREIGN KEY (id_detalhe)
        REFERENCES detalhe_venda(id_detalhe),

    CONSTRAINT chk_movimento_tipo
        CHECK (tipo IN (
            'Entrada',
            'Saída',
            'Venda',
            'Devolução',
            'Ajuste'
        )),

    CONSTRAINT chk_movimento_quantidade
        CHECK (quantidade <> 0),

    CONSTRAINT chk_movimento_venda
        CHECK (
            (tipo = 'Venda' AND id_detalhe IS NOT NULL)
            OR
            (tipo <> 'Venda' AND id_detalhe IS NULL)
        )

);


-- 10. TABELA COLABORADOR
CREATE TABLE colaborador (

    id_colaborador INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    nome VARCHAR(150) NOT NULL,

    email VARCHAR(150) UNIQUE,

    telefone VARCHAR(20),

    ativo BOOLEAN NOT NULL DEFAULT TRUE

);

-- 11. TABELA POPUP_COLABORADOR
CREATE TABLE popup_colaborador (

    id_popup INTEGER NOT NULL,

    id_colaborador INTEGER NOT NULL,

    funcao VARCHAR(100),

    CONSTRAINT pk_popup_colaborador
        PRIMARY KEY (id_popup, id_colaborador),

    CONSTRAINT fk_popup_colaborador_popup
        FOREIGN KEY (id_popup)
        REFERENCES popup_store(id_popup),

    CONSTRAINT fk_popup_colaborador_colaborador
        FOREIGN KEY (id_colaborador)
        REFERENCES colaborador(id_colaborador)

);


-- 12. TABELA UTILIZADOR
CREATE TABLE utilizador (

    id_utilizador INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    nome VARCHAR(150) NOT NULL,

    email VARCHAR(150) NOT NULL UNIQUE,

    password_hash VARCHAR(255) NOT NULL,

    perfil VARCHAR(20) NOT NULL DEFAULT 'Administrador',

    ativo BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT chk_utilizador_perfil
        CHECK (perfil IN ('Administrador', 'Operador'))

);





