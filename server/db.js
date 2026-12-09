// Camada de acesso ao PostgreSQL.
// Conexão via pool (node-postgres) com campos separados do .env
// (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME) — evita parsing de URL.
// O projeto vai crescer, então as queries ficam isoladas aqui
// para que novos domínios sigam o mesmo padrão.

// Carrega o .env ANTES de criar o pool: em ESM os imports são
// avaliados antes do corpo do index.js, então o dotenv.config()
// lá chegaría tarde demais e o pool nasceria com undefined.
import 'dotenv/config';
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  // String() garante que o driver receba a senha como string
  // (evita o erro SASL quando a senha vem como número do ambiente).
  password: String(process.env.DB_PASSWORD ?? ''),
  database: process.env.DB_NAME,
  // Pequeno pool: servidor único, sem carga alta por enquanto.
  max: 5,
});

export function getPool() {
  return pool;
}

// Testa a conexão (usado no boot do servidor).
export async function assertDb() {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
  } finally {
    client.release();
  }
}

// ---------- Eventos ----------

// Mapeia linha do banco para o objeto usado pelo frontend.
function rowToEvent(row) {
  return {
    id: row.id,
    title: row.title,
    date: row.date instanceof Date ? row.date.toISOString().slice(0, 10) : String(row.date),
    time: row.time ? String(row.time) : '',
    location: row.location ?? '',
    description: row.description ?? '',
    coverUrl: row.cover_url ?? '',
  };
}

export async function listEvents() {
  const { rows } = await pool.query(
    'SELECT * FROM eventos ORDER BY date ASC, time ASC'
  );
  return rows.map(rowToEvent);
}

export async function getEvent(id) {
  const { rows } = await pool.query('SELECT * FROM eventos WHERE id = $1', [id]);
  return rows[0] ? rowToEvent(rows[0]) : null;
}

export async function createEvent({ title, date, time, location, description, coverUrl }) {
  const { rows } = await pool.query(
    `INSERT INTO eventos (title, date, time, location, description, cover_url)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [title, date, time || null, location || null, description || null, coverUrl || null]
  );
  return rowToEvent(rows[0]);
}

export async function updateEvent(id, { title, date, time, location, description, coverUrl }) {
  const { rows } = await pool.query(
    `UPDATE eventos
     SET title = $1, date = $2, time = $3, location = $4, description = $5, cover_url = $6
     WHERE id = $7
     RETURNING *`,
    [title, date, time || null, location || null, description || null, coverUrl || null, id]
  );
  return rows[0] ? rowToEvent(rows[0]) : null;
}

export async function deleteEvent(id) {
  const { rowCount } = await pool.query('DELETE FROM eventos WHERE id = $1', [id]);
  return rowCount > 0;
}

// ---------- Pessoas ----------

// Mapeia linha do banco para o objeto usado pelo frontend.
function rowToPerson(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email ?? '',
    phone: row.phone ?? '',
    birthDate: row.birth_date instanceof Date ? row.birth_date.toISOString().slice(0, 10) : String(row.birth_date ?? ''),
    notes: row.notes ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listPeople() {
  const { rows } = await pool.query('SELECT * FROM pessoas ORDER BY name ASC');
  return rows.map(rowToPerson);
}

export async function getPerson(id) {
  const { rows } = await pool.query('SELECT * FROM pessoas WHERE id = $1', [id]);
  return rows[0] ? rowToPerson(rows[0]) : null;
}

export async function createPerson({ name, email, phone, birthDate, notes }) {
  const { rows } = await pool.query(
    `INSERT INTO pessoas (name, email, phone, birth_date, notes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [name, email || null, phone || null, birthDate || null, notes || null]
  );
  return rowToPerson(rows[0]);
}

export async function updatePerson(id, { name, email, phone, birthDate, notes }) {
  const { rows } = await pool.query(
    `UPDATE pessoas
     SET name = $1, email = $2, phone = $3, birth_date = $4, notes = $5
     WHERE id = $6
     RETURNING *`,
    [name, email || null, phone || null, birthDate || null, notes || null, id]
  );
  return rows[0] ? rowToPerson(rows[0]) : null;
}

export async function deletePerson(id) {
  const { rowCount } = await pool.query('DELETE FROM pessoas WHERE id = $1', [id]);
  return rowCount > 0;
}