// Cliente HTTP para a API de eventos (server/).
// Em dev (Vite), o proxy no vite.config.js redireciona /api para o backend.
// Em produção, defina VITE_API_URL no .env do frontend.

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
    throw new Error(message);
  }

  if (res.status === 204) return null;
  return res.json();
}

export function listEvents() {
  return request('/api/eventos');
}

export function getEvent(id) {
  return request(`/api/eventos/${id}`);
}

export function createEvent(data) {
  return request('/api/eventos', { method: 'POST', body: data });
}

export function updateEvent(id, data) {
  return request(`/api/eventos/${id}`, { method: 'PUT', body: data });
}

export function deleteEvent(id) {
  return request(`/api/eventos/${id}`, { method: 'DELETE' });
}