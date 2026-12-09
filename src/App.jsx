import { useState } from 'react';
import Navbar from './components/Navbar';
import EventList from './components/EventList';
import EventForm from './components/EventForm';
import PersonList from './components/PersonList';
import PersonForm from './components/PersonForm';
import ConfirmDialog from './components/ConfirmDialog';
import { useEvents } from './hooks/useEvents';
import { usePeople } from './hooks/usePeople';

export default function App() {
  const [view, setView] = useState('eventos');

  const { events, loading: loadingEvents, error: errorEvents, createEvent, updateEvent, deleteEvent } = useEvents();
  const { people, loading: loadingPeople, error: errorPeople, createPerson, updatePerson, deletePerson } = usePeople();

  // ---- Estado do formulário de eventos ----
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  // ---- Estado do formulário de pessoas ----
  const [showPersonForm, setShowPersonForm] = useState(false);
  const [editingPerson, setEditingPerson] = useState(null);
  const [savingPerson, setSavingPerson] = useState(false);
  const [personServerError, setPersonServerError] = useState('');

  // ---- Estado do diálogo de exclusão ----
  const [deletingEvent, setDeletingEvent] = useState(null);
  const [deletingPerson, setDeletingPerson] = useState(null);

  function handleSaveEvent(data) {
    if (editingEvent) {
      updateEvent(editingEvent.id, data);
    } else {
      createEvent(data);
    }
    setShowEventForm(false);
    setEditingEvent(null);
  }

  async function handleSavePerson(data) {
    setSavingPerson(true);
    setPersonServerError('');
    try {
      if (editingPerson) {
        await updatePerson(editingPerson.id, data);
      } else {
        await createPerson(data);
      }
      setShowPersonForm(false);
      setEditingPerson(null);
    } catch (err) {
      // Mensagem amigável do backend (409 duplicateEmail ou validação)
      setPersonServerError(err.message || 'Não foi possível salvar a pessoa.');
    } finally {
      setSavingPerson(false);
    }
  }

  function handleDeleteConfirm() {
    if (deletingPerson) {
      deletePerson(deletingPerson.id);
      setDeletingPerson(null);
    } else if (deletingEvent) {
      deleteEvent(deletingEvent.id);
      setDeletingEvent(null);
    }
  }

  const isPeople = view === 'pessoas';

  return (
    <div className="app">
      <Navbar
        view={view}
        onViewChange={(v) => {
          setView(v);
          setShowEventForm(false);
          setShowPersonForm(false);
          setEditingEvent(null);
          setEditingPerson(null);
        }}
        onNewEvent={() => { setEditingEvent(null); setShowEventForm(true); }}
        onNewPerson={() => { setEditingPerson(null); setPersonServerError(''); setShowPersonForm(true); }}
      />

      <main className="content">
        {!isPeople && (
          <>
            {errorEvents && <p className="error">{errorEvents}</p>}
            {loadingEvents && <p className="loading">Carregando eventos…</p>}
            {!loadingEvents && !errorEvents && showEventForm && (
              <EventForm
                event={editingEvent}
                onSave={handleSaveEvent}
                onCancel={() => { setShowEventForm(false); setEditingEvent(null); }}
              />
            )}
            <EventList
              events={events}
              onEdit={(event) => { setEditingEvent(event); setShowEventForm(true); }}
              onDelete={setDeletingEvent}
            />
          </>
        )}

        {isPeople && (
          <>
            {errorPeople && <p className="error">{errorPeople}</p>}
            {loadingPeople && <p className="loading">Carregando pessoas…</p>}
            {!loadingPeople && !errorPeople && showPersonForm && (
              <PersonForm
                person={editingPerson}
                onSave={handleSavePerson}
                onCancel={() => { setShowPersonForm(false); setEditingPerson(null); }}
                saving={savingPerson}
                serverError={personServerError}
              />
            )}
            <PersonList
              people={people}
              onEdit={(person) => { setEditingPerson(person); setPersonServerError(''); setShowPersonForm(true); }}
              onDelete={setDeletingPerson}
            />
          </>
        )}

        {(deletingEvent || deletingPerson) && (
          <ConfirmDialog
            event={deletingEvent || deletingPerson}
            onConfirm={handleDeleteConfirm}
            onCancel={() => { setDeletingEvent(null); setDeletingPerson(null); }}
          />
        )}
      </main>
    </div>
  );
}