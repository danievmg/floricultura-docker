const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
});

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'online', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

app.get('/api/categorias', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categorias ORDER BY nome ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.get('/api/resumo', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*)::int AS total_produtos,
        COALESCE(SUM(estoque), 0)::int AS total_unidades,
        COALESCE(SUM(preco * estoque), 0)::numeric(12,2) AS valor_estoque,
        COUNT(*) FILTER (WHERE estoque <= 5)::int AS estoque_baixo
      FROM produtos
    `);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.get('/api/produtos', async (req, res) => {
  const { busca, categoria_id } = req.query;
  try {
    let query = `
      SELECT p.*, c.nome AS categoria_nome, c.cor AS categoria_cor
      FROM produtos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (busca) {
      params.push(`%${busca}%`);
      query += ` AND (p.nome ILIKE $${params.length} OR p.descricao ILIKE $${params.length})`;
    }

    if (categoria_id) {
      params.push(categoria_id);
      query += ` AND p.categoria_id = $${params.length}`;
    }

    query += ' ORDER BY p.id DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/produtos', async (req, res) => {
  const { nome, descricao, preco, estoque, categoria_id } = req.body;

  if (!nome || preco === undefined || preco < 0 || estoque === undefined || estoque < 0) {
    return res.status(400).json({ erro: 'Dados inválidos. Verifique nome, preço e estoque.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO produtos (nome, descricao, preco, estoque, categoria_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [nome.trim(), descricao || '', Number(preco), Number(estoque), categoria_id || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.patch('/api/produtos/:id/estoque', async (req, res) => {
  const { id } = req.params;
  const { delta } = req.body;

  if (!Number.isInteger(delta)) {
    return res.status(400).json({ erro: 'Delta deve ser um número inteiro.' });
  }

  try {
    const result = await pool.query(
      `UPDATE produtos
       SET estoque = estoque + $1
       WHERE id = $2 AND (estoque + $1) >= 0
       RETURNING *`,
      [delta, id]
    );

    if (result.rowCount === 0) {
      return res.status(400).json({ erro: 'Operação inválida: estoque insuficiente ou produto inexistente.' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.delete('/api/produtos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM produtos WHERE id = $1 RETURNING id', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }
    res.json({ mensagem: 'Produto removido com sucesso.' });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.listen(3001, () => {
  console.log('API FloraGestão ativa na porta 3001');
});
