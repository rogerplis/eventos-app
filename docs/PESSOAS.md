# 👥 Módulo de Pessoas — Design

Documento de design do CRUD de pessoas. O padrão segue o estabelecido no módulo
de eventos (mesma camada de acesso, validação no backend, hook + componentes no
frontend).

## 1. Banco de dados

### Tabela `pessoas`

```sql
CREATE TABLE IF NOT EXISTS pessoas (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(200) NOT NULL,
  email       VARCHAR(300),
  phone       VARCHAR(30),
  birth_date  DATE,
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_pessoas_email ON pessoas (email);
CREATE INDEX IF NOT EXISTS idx_pessoas_name ON pessoas (name);
```

Decisões:

- **UUID** + `created_at`/`updated_at`: mesmo padrão do README (o trigger
  `atualizar_updated_at()` já existe e é genérico — basta criar o trigger para
  a tabela `pessoas`).
- **`email` UNIQUE**: índice único para evitar duplicatas; o valor `NULL` é
  permitido (PostgreSQL trata `NULL` como distinto em unique indexes).
- **`phone` e `birth_date` opcionais**: nem toda pessoa tem telefone; data de
  nascimento é opcional por padrão.
- Sem foto/capa por enquanto — se aparecer demanda, adiciona `photo_url TEXT`
  e reusa o fluxo de upload do Cloudinary (mesmo endpoint `/api/upload`).

## 2. Backend (rotas)

Base: `/api/pessoas` (espelhando `/api/eventos`).

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/pessoas` | Lista pessoas (ordenadas por `name ASC`) |
| GET | `/api/pessoas/:id` | Detalhe de uma pessoa (404 se não existe) |
| POST | `/api/pessoas` | Cria pessoa (valida nome obrigatório, email formato) |
| PUT | `/api/pessoas/:id` | Atualiza pessoa (mesma validação; 404 se não existe) |
| DELETE | `/api/pessoas/:id` | Exclui pessoa (204; 404 se não existe) |

### Validação (`validatePerson`)

- `name`: obrigatório, não pode ser só espaços.
- `email`: opcional; se informado, deve bater com regex de email simples.
- Repete o padrão de resposta de erro do módulo eventos: `{ errors: [...] }`
  com status 400.

### Camada de acesso (`server/db.js`)

Novas funções seguindo o mesmo shape das de eventos:

- `listPeople()` → `SELECT * FROM pessoas ORDER BY name ASC`
- `getPerson(id)`
- `createPerson({ name, email, phone, birthDate, notes })`
- `updatePerson(id, {...})`
- `deletePerson(id)`

Mapeamento de linha → objeto (`rowToPerson`) devolve camelCase para o frontend:
`id, name, email, phone, birthDate, notes, createdAt, updatedAt`.

## 3. Frontend

### API client (`src/api/pessoas.js`)

Espelha `src/api/events.js` — funções `listPeople`, `getPerson`, `createPerson`,
`updatePerson`, `deletePerson` usando o mesmo helper `request` (extraído ou
duplicado com o mesmo padrão).

### Hook (`src/hooks/usePeople.js`)

Espelha `useEvents`: estado `people`, `loading`, `error` + funções de CRUD que
mantêm a lista sincronizada (`setPeople`).

### Componentes

- `src/components/PersonList.jsx` — grid de cards (nome, email, telefone,
  nascimento, notas), com ações Editar/Excluir.
- `src/components/PersonForm.jsx` — modal de criação/edição com validação
  client-side (nome obrigatório, formato de email).
- `ConfirmDialog` já existente é reutilizado para a confirmação de exclusão.

### Integração no App

- **Navbar**: ganha um segundo botão — `+ Nova pessoa` (o botão existente de
  evento continua).
- **App.jsx**: estado `view` (`'eventos' | 'pessoas'`) controlado por abas na
  navbar; o conteúdo renderiza `EventList`/`EventForm` ou `PersonList`/
  `PersonForm` conforme a view. O fluxo de edição/exclusão de cada entidade
  permanece separado (estado próprio de form/dialog por entidade).

## 4. Ordem de implementação

1. SQL da tabela (manual, via psql/Docker — mesmo fluxo do eventos)
2. `db.js` (funções) → `index.js` (rotas) → validação
3. `api/pessoas.js` → `usePeople.js`
4. Componentes → Navbar/App
5. Build + commit + push

## 5. Fora de escopo (por enquanto)

- Upload de foto (pré-requisito pronto: `/api/upload` + Cloudinary)
- Paginação/filtro/busca (lista pequena no início)
- Relacionamento pessoa↔evento (participação em eventos) — se quiser, é o
  próximo passo natural: tabela `eventos_participantes`.