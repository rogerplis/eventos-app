// Hook de eventos: gerencia a lista de eventos e as operações de CRUD.

import { useState, useEffect } from 'react';
import { loadEvents, saveEvents } from '../utils/storage';

export function useEvents() {
  const [events, setEvents] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setEvents(loadEvents());
    setLoaded(true);
  }, []);

  // Persiste a lista sempre que muda (após carregar).
  useEffect(() => {
    if (loaded) saveEvents(events);
  }, [events, loaded]);

  function createEvent(data) {
    const newEvent = { ...data, id: Date.now().toString() };
    setEvents((prev) => [...prev, newEvent]);
    return newEvent;
  }

  function updateEvent(id, data) {
    setEvents((prev) =>
      prev.map((event) => (event.id === id ? { ...event, ...data } : event))
    );
  }

  function deleteEvent(id) {
    setEvents((prev) => prev.filter((event) => event.id !== id));
  }

  return { events, createEvent, updateEvent, deleteEvent };
}