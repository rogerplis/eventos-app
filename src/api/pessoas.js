// Cliente HTTP para a API de pessoas (server/).
// Mesmo padrão de src/api/events.js.

const API_URL = import.meta.env.VITE_API_URL ?? '';

async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let message = `Erro ${res.status}`;
    try {
      const data = await res.json();
      if (data.errors) message = data.errors.join(' ');
      else if (data.error) message = data.error;
    } catch {
      // resposta sem JSON
    }
    const err = new Error(message);
    // Flag para o formulário mostrar a mensagem amigável de e-mail duplicado
    // (o backend responde 409 com duplicateEmail: true).
    err.duplicateEmail = res.status === 409;
    throw err;
  }

  if (res.status === 204) return null;
  return res.json();
}

export function listPeople() {
  return request('/api/pessoas');
}

export function getPerson(id) {
  return request(`/api/pessoas/${id}`);
}

export function createPerson(data) {
  return request('/api/pessoas', { method: 'POST', body: data });
}

export function updatePerson(id, data) {
  return request(`/api/pessoas/${id}`, { method: 'PUT', body: data });
}

export function deletePerson(id) {
  return request(`/api/pessoas/${id}`, { method: 'DELETE' });
}