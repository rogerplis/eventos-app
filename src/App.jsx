import { useState } from 'react';
import Navbar from './components/Navbar';
import EventList from './components/EventList';
import EventForm from './components/EventForm';
import ConfirmDialog from './components/ConfirmDialog';
import { useEvents } from './hooks/useEvents';

export default function App() {
  const { events, loading, error, createEvent, updateEvent, deleteEvent } = useEvents();
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deletingEvent, setDeletingEvent] = useState(null);

  function openNewForm() {
    setEditingEvent(null);
    setShowForm(true);
  }

  function openEditForm(event) {
    setEditingEvent(event);
    setShowForm(true);
  }

  function handleSave(data) {
    if (editingEvent) {
      updateEvent(editingEvent.id, data);
    } else {
      createEvent(data);
    }
    setShowForm(false);
    setEditingEvent(null);
  }

  function handleDeleteConfirm() {
    deleteEvent(deletingEvent.id);
    setDeletingEvent(null);
  }

  return (
    <div className="app">
      <Navbar onNewEvent={openNewForm} />

      <main className="content">
        {error && <p className="error">{error}</p>}

        {loading && <p className="loading">Carregando eventos…</p>}

        {!loading && !error && showForm && (
          <EventForm
            event={editingEvent}
            onSave={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditingEvent(null);
            }}
          />
        )}

        {deletingEvent && (
          <ConfirmDialog
            event={deletingEvent}
            onConfirm={handleDeleteConfirm}
            onCancel={() => setDeletingEvent(null)}
          />
        )}

        <EventList
          events={events}
          onEdit={openEditForm}
          onDelete={setDeletingEvent}
        />
      </main>
    </div>
  );
}