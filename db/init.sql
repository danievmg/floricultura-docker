CREATE TABLE IF NOT EXISTS categorias (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE,
    cor VARCHAR(20) NOT NULL DEFAULT '#059669'
);

CREATE TABLE IF NOT EXISTS produtos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    descricao TEXT,
    preco NUMERIC(10, 2) NOT NULL CHECK (preco >= 0),
    estoque INTEGER NOT NULL DEFAULT 0 CHECK (estoque >= 0),
    categoria_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO categorias (nome, cor) VALUES
    ('Buquês', '#e11d48'),
    ('Orquídeas & Exóticas', '#7c3aed'),
    ('Plantas de Interior', '#059669'),
    ('Arranjos & Presentes', '#d97706');

INSERT INTO produtos (nome, descricao, preco, estoque, categoria_id) VALUES
    ('Buquê de 12 Rosas Colombianas', 'Rosas vermelhas de haste longa envoltas em papel kraft e fita de cetim.', 149.90, 8, 1),
    ('Orquídea Phalaenopsis Branca', 'Vaso cerâmico minimalista com duas hastes floridas e substrato tratado.', 119.00, 4, 2),
    ('Costela-de-Adão (Monstera)', 'Folhagem tropical exuberante ideal para ambientes internos bem iluminados.', 85.50, 12, 3),
    ('Arranjo Campo de Girassóis', 'Composição vibrante com 6 girassóis frescos, astromélias e eucalipto.', 135.00, 3, 4),
    ('Zamioculca Purificadora', 'Planta de baixa manutenção resistente à meia-sombra em vaso fosco.', 69.90, 15, 3),
    ('Buquê Mix Primavera Pastel', 'Combinação delicada de lírios, rosas chá e gipsofilas.', 165.00, 5, 1);
