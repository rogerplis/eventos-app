// Servidor de eventos: API CRUD no PostgreSQL + upload de capas para o Cloudinary.
// O CLOUDINARY_API_SECRET e as credenciais do banco ficam APENAS aqui (backend).
//
// Rotas:
//   GET    /api/eventos        → lista eventos (ordenados por data/hora)
//   GET    /api/eventos/:id    → detalhe de um evento
//   POST   /api/eventos        → cria evento
//   PUT    /api/eventos/:id    → edita evento
//   DELETE /api/eventos/:id    → exclui evento
//   GET    /api/pessoas        → lista pessoas (ordenadas por nome)
//   GET    /api/pessoas/:id    → detalhe de uma pessoa
//   POST   /api/pessoas        → cria pessoa
//   PUT    /api/pessoas/:id    → edita pessoa
//   DELETE /api/pessoas/:id    → exclui pessoa
//   POST   /api/upload         → upload de imagem (multipart) → Cloudinary
//   GET    /api/health         → status do servidor e do banco

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';
import {
  listEvents, getEvent, createEvent, updateEvent, deleteEvent,
  listPeople, getPerson, createPerson, updatePerson, deletePerson,
  assertDb,
} from './db.js';

dotenv.config();

const {
  DB_HOST,
  DB_PORT,
  DB_USER,
  DB_PASSWORD,
  DB_NAME,
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
  CLOUDINARY_FOLDER = 'eventos-app/capas',
  PORT = 4000,
} = process.env;

if (!DB_HOST || !DB_USER || !DB_NAME) {
  console.error(
    '❌ Faltam variáveis de banco no .env (copie .env.example e preencha):\n' +
      '   DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME'
  );
  process.exit(1);
}

if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
  console.error(
    '❌ Faltam variáveis de ambiente do Cloudinary. Copie .env.example para .env e preencha:\n' +
      '   CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET'
  );
  process.exit(1);
}

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
});

const app = express();
app.use(cors()); // em produção, restrinja a origem do frontend
app.use(express.json()); // body JSON para as rotas de eventos

// ---------- Upload de imagem (Cloudinary) ----------

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype?.startsWith('image/')) cb(null, true);
    else cb(new Error('Apenas imagens são aceitas.'));
  },
});

app.post('/api/upload', upload.single('cover'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
    }

    // Envia o buffer direto para o Cloudinary (signed, sem URL pública do arquivo)
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: CLOUDINARY_FOLDER,
          resource_type: 'image',
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });

    res.json({
      ok: true,
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (err) {
    console.error('Erro no upload:', err);
    res.status(500).json({ error: 'Falha no upload para o Cloudinary.' });
  }
});

// ---------- Eventos (PostgreSQL) ----------

function validateEvent(body) {
  const errors = [];
  if (!body.title || !String(body.title).trim()) errors.push('Título é obrigatório.');
  if (!body.date || !/^\d{4}-\d{2}-\d{2}$/.test(String(body.date))) errors.push('Data deve estar no formato YYYY-MM-DD.');
  return errors;
}

app.get('/api/eventos', async (req, res) => {
  try {
    const events = await listEvents();
    res.json(events);
  } catch (err) {
    console.error('Erro ao listar eventos:', err);
    res.status(500).json({ error: 'Falha ao carregar os eventos.' });
  }
});

app.get('/api/eventos/:id', async (req, res) => {
  try {
    const event = await getEvent(req.params.id);
    if (!event) return res.status(404).json({ error: 'Evento não encontrado.' });
    res.json(event);
  } catch (err) {
    console.error('Erro ao buscar evento:', err);
    res.status(500).json({ error: 'Falha ao buscar o evento.' });
  }
});

app.post('/api/eventos', async (req, res) => {
  const errors = validateEvent(req.body);
  if (errors.length) return res.status(400).json({ errors });

  try {
    const event = await createEvent(req.body);
    res.status(201).json(event);
  } catch (err) {
    console.error('Erro ao criar evento:', err);
    res.status(500).json({ error: 'Falha ao criar o evento.' });
  }
});

app.put('/api/eventos/:id', async (req, res) => {
  const errors = validateEvent(req.body);
  if (errors.length) return res.status(400).json({ errors });

  try {
    const event = await updateEvent(req.params.id, req.body);
    if (!event) return res.status(404).json({ error: 'Evento não encontrado.' });
    res.json(event);
  } catch (err) {
    console.error('Erro ao editar evento:', err);
    res.status(500).json({ error: 'Falha ao editar o evento.' });
  }
});

app.delete('/api/eventos/:id', async (req, res) => {
  try {
    const removed = await deleteEvent(req.params.id);
    if (!removed) return res.status(404).json({ error: 'Evento não encontrado.' });
    res.status(204).end();
  } catch (err) {
    console.error('Erro ao excluir evento:', err);
    res.status(500).json({ error: 'Falha ao excluir o evento.' });
  }
});

// ---------- Pessoas (PostgreSQL) ----------

// Captura violações de unicidade do Postgres (código 23505) e devolve
// uma mensagem amigável, sem stacktrace no console.
function handleDuplicate(err) {
  if (err?.code === '23505' && /_email_key|email/i.test(err.detail || '')) {
    return { status: 409, body: { error: 'Este e-mail já está cadastrado.', duplicateEmail: true } };
  }
  return null;
}

function validatePerson(body) {
  const errors = [];
  if (!body.name || !String(body.name).trim()) errors.push('Nome é obrigatório.');
  if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(body.email))) {
    errors.push('E-mail inválido.');
  }
  return errors;
}

app.get('/api/pessoas', async (req, res) => {
  try {
    const people = await listPeople();
    res.json(people);
  } catch (err) {
    console.error('Erro ao listar pessoas:', err);
    res.status(500).json({ error: 'Falha ao carregar as pessoas.' });
  }
});

app.get('/api/pessoas/:id', async (req, res) => {
  try {
    const person = await getPerson(req.params.id);
    if (!person) return res.status(404).json({ error: 'Pessoa não encontrada.' });
    res.json(person);
  } catch (err) {
    console.error('Erro ao buscar pessoa:', err);
    res.status(500).json({ error: 'Falha ao buscar a pessoa.' });
  }
});

app.post('/api/pessoas', async (req, res) => {
  const errors = validatePerson(req.body);
  if (errors.length) return res.status(400).json({ errors });

  try {
    const person = await createPerson(req.body);
    res.status(201).json(person);
  } catch (err) {
    const dupe = handleDuplicate(err);
    if (dupe) return res.status(dupe.status).json(dupe.body);
    console.error('Erro ao criar pessoa:', err);
    res.status(500).json({ error: 'Falha ao criar a pessoa.' });
  }
});

app.put('/api/pessoas/:id', async (req, res) => {
  const errors = validatePerson(req.body);
  if (errors.length) return res.status(400).json({ errors });

  try {
    const person = await updatePerson(req.params.id, req.body);
    if (!person) return res.status(404).json({ error: 'Pessoa não encontrada.' });
    res.json(person);
  } catch (err) {
    const dupe = handleDuplicate(err);
    if (dupe) return res.status(dupe.status).json(dupe.body);
    console.error('Erro ao editar pessoa:', err);
    res.status(500).json({ error: 'Falha ao editar a pessoa.' });
  }
});

app.delete('/api/pessoas/:id', async (req, res) => {
  try {
    const removed = await deletePerson(req.params.id);
    if (!removed) return res.status(404).json({ error: 'Pessoa não encontrada.' });
    res.status(204).end();
  } catch (err) {
    console.error('Erro ao excluir pessoa:', err);
    res.status(500).json({ error: 'Falha ao excluir a pessoa.' });
  }
});

// ---------- Health ----------

app.get('/api/health', async (req, res) => {
  try {
    await assertDb();
    res.json({
      ok: true,
      cloudName: CLOUDINARY_CLOUD_NAME,
      db: 'connected',
    });
  } catch (err) {
    console.error('Health check falhou:', err);
    res.status(503).json({ ok: false, db: 'disconnected', error: err.message });
  }
});

// ---------- Boot ----------

app.listen(PORT, async () => {
  console.log(`✅ Servidor de eventos rodando em http://localhost:${PORT}`);
  console.log(`   Cloud: ${CLOUDINARY_CLOUD_NAME} | Pasta: ${CLOUDINARY_FOLDER}`);
  try {
    await assertDb();
    console.log('   Banco: PostgreSQL conectado');
  } catch (err) {
    console.error('⚠️  Banco indisponível:', err.message);
  }
});