-- POP-UP STORE MANAGER
-- Dados iniciais de teste

-- 1. LOCALIZACOES

INSERT INTO localizacao (nome, morada, cidade)
VALUES
    ('Espaço Lisboa Centro', 'Rua Augusta, 100', 'Lisboa'),
    ('Espaço Porto Centro', 'Rua de Santa Catarina, 200', 'Porto'),
    ('Espaço Coimbra Centro', 'Rua Ferreira Borges, 50', 'Coimbra');


-- 2. CATEGORIAS

INSERT INTO categoria (nome)
VALUES
    ('T-shirts'),
    ('Hoodies'),
    ('Sweatshirts'),
    ('Acessórios');


-- 3. POP-UP STORES
INSERT INTO popup_store
    (nome, id_localizacao, data_inicio, data_fim, estado)
VALUES
    (
        'Pop-up Lisboa',
        (SELECT id_localizacao
         FROM localizacao
         WHERE nome = 'Espaço Lisboa Centro'),
        '2026-11-20',
        '2026-11-30',
        'Concluída'
    ),
    (
        'Pop-up Porto',
        (SELECT id_localizacao
         FROM localizacao
         WHERE nome = 'Espaço Porto Centro'),
        '2026-12-10',
        '2026-12-15',
        'Planeada'
    ),
    (
        'Pop-up Coimbra',
        (SELECT id_localizacao
         FROM localizacao
         WHERE nome = 'Espaço Coimbra Centro'),
        '2026-10-05',
        '2026-10-10',
        'Concluída'
    );
