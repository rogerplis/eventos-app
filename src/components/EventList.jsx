import EventCard from './EventCard';

export default function EventList({ events, onEdit, onDelete }) {
  if (events.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-icon">🗓️</p>
        <h2>Nenhum evento ainda</h2>
        <p>Crie seu primeiro evento clicando em “+ Novo evento”.</p>
      </div>
    );
  }

  return (
    <section className="event-grid">
      {events.map((event) => (
        <EventCard
          key={event.id}
          event={event}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </section>
  );
}