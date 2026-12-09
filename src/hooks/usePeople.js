// Hook de pessoas: consome a API /api/pessoas (server/).
// Espelha o useEvents.

import { useState, useEffect } from 'react';
import * as api from '../api/pessoas';

export function usePeople() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const data = await api.listPeople();
        if (mounted) {
          setPeople(data);
          setError(null);
        }
      } catch (e) {
        if (mounted) setError(e.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => { mounted = false; };
  }, []);

  async function createPerson(data) {
    const created = await api.createPerson(data);
    setPeople((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
    return created;
  }

  async function updatePerson(id, data) {
    const updated = await api.updatePerson(id, data);
    setPeople((prev) =>
      prev.map((person) => (person.id === id ? updated : person)).sort((a, b) => a.name.localeCompare(b.name))
    );
    return updated;
  }

  async function deletePerson(id) {
    await api.deletePerson(id);
    setPeople((prev) => prev.filter((person) => person.id !== id));
  }

  return { people, loading, error, createPerson, updatePerson, deletePerson };
}