# 📅 Eventos App

Aplicação React (Vite) para gestão de eventos, com upload de capas via Cloudinary e banco de dados PostgreSQL.

## Estrutura

```
eventos-app/
├── index.html
├── package.json          # frontend (React + Vite)
├── vite.config.js
└── src/                  # componentes, hooks e utils do frontend
    └── ...

server/                   # backend Node/Express
├── index.js              # API + upload para o Cloudinary
├── package.json
└── .env                  # credenciais (não vai para o git)
```

## Pré-requisitos

- Node.js 20+
- Docker (para o PostgreSQL)
- Conta no Cloudinary

## 1. Subir o banco de dados (Docker)

O projeto usa PostgreSQL rodando em Docker. Se ainda não tem o container:

```bash
docker run -d \
  --name postgres-eventos \
  -e POSTGRES_USER=n8n \
  -e POSTGRES_PASSWORD=n8n \
  -e POSTGRES_DB=estudo_open \
  -p 5432:5432 \
  postgres:17-alpine
```

Se o banco já existe (ex.: no Docker do n8n), basta garantir que a porta 5432
esteja acessível. Do container/WSL, o host é acessível via `host.docker.internal`.

### Criar a tabela `eventos`

Conecte ao banco e execute o schema:

```bash
docker exec -it postgres-eventos psql -U n8n -d estudo_open
```

```sql
CREATE TABLE IF NOT EXISTS eventos (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       VARCHAR(200) NOT NULL,
  date        DATE NOT NULL,
  time        TIME,
  location    VARCHAR(300),
  description TEXT,
  cover_url   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_eventos_date ON eventos (date);
CREATE INDEX IF NOT EXISTS idx_eventos_location ON eventos (location);

CREATE OR REPLACE FUNCTION atualizar_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_eventos_updated_at ON eventos;
CREATE TRIGGER trg_eventos_updated_at
  BEFORE UPDATE ON eventos
  FOR EACH ROW EXECUTE FUNCTION atualizar_updated_at();
```

## 2. Configurar as variáveis de ambiente

No `server/`:

```bash
cd server
cp .env.example .env
```

Preencha o `.env`:

| Variável | Descrição |
|---|---|
| `DB_HOST` | Host do PostgreSQL (ex.: `host.docker.internal`) |
| `DB_PORT` | Porta do PostgreSQL (padrão: 5432) |
| `DB_USER` | Usuário do banco |
| `DB_PASSWORD` | Senha do banco |
| `DB_NAME` | Nome do banco (ex.: `estudo_open`) |
| `CLOUDINARY_CLOUD_NAME` | Nome do cloud no Cloudinary |
| `CLOUDINARY_API_KEY` | API key do Cloudinary |
| `CLOUDINARY_API_SECRET` | API secret do Cloudinary (só no servidor!) |
| `CLOUDINARY_FOLDER` | Pasta de destino das imagens (padrão: `eventos-app/capas`) |
| `PORT` | Porta do servidor (padrão: 4000) |

## 3. Subir o servidor

```bash
cd server
npm install
npm start          # ou: node index.js
```

O servidor sobe em `http://localhost:4000` com as rotas:

- `GET  /api/health` — status do servidor
- `POST /api/upload` — upload de imagem (multipart, campo `cover`) → Cloudinary

## 4. Subir o frontend

Em outro terminal:

```bash
cd eventos-app
npm install
npm run dev
```

O frontend abre em `http://localhost:5173`.

## Notas

- O `.env` está no `.gitignore` — nunca commitar credenciais.
- O projeto vai crescer: novas tabelas devem seguir o mesmo padrão (UUID, `created_at`/`updated_at`, índices nas colunas de consulta).