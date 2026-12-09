// Hook de eventos: consome a API (server/) para o CRUD.
// Os dados agora vivem no PostgreSQL; o localStorage deixou de ser a fonte de verdade.

import { useState, useEffect } from 'react';
import * as api from '../api/events';

export function useEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const data = await api.listEvents();
        if (mounted) {
          setEvents(data);
          setError(null);
        }
      } catch (e) {
        if (mounted) setError(e.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  async function createEvent(data) {
    const created = await api.createEvent(data);
    setEvents((prev) => [...prev, created]);
    return created;
  }

  async function updateEvent(id, data) {
    const updated = await api.updateEvent(id, data);
    setEvents((prev) => prev.map((event) => (event.id === id ? updated : event)));
    return updated;
  }

  async function deleteEvent(id) {
    await api.deleteEvent(id);
    setEvents((prev) => prev.filter((event) => event.id !== id));
  }

  return { events, loading, error, createEvent, updateEvent, deleteEvent };
}