import { formatEventDate } from '../utils/format';

export default function EventCard({ event, onEdit, onDelete }) {
  const dateInfo = formatEventDate(event.date, event.time);

  return (
    <article className="card">
      {event.coverUrl && (
        <div className="card-cover">
          <img src={event.coverUrl} alt={`Capa de ${event.title}`} loading="lazy" />
        </div>
      )}

      <div className="card-date">
        <span className="card-day">{dateInfo.day}</span>
        <span className="card-month">{dateInfo.month}</span>
      </div>

      <div className="card-body">
        <h3 className="card-title">{event.title}</h3>
        <p className="card-meta">
          {dateInfo.time} · {dateInfo.fullDate}
        </p>
        {event.location && (
          <p className="card-meta">📍 {event.location}</p>
        )}
        {event.description && (
          <p className="card-description">{event.description}</p>
        )}
      </div>

      <div className="card-actions">
        <button className="btn btn-ghost" onClick={() => onEdit(event)}>
          Editar
        </button>
        <button
          className="btn btn-danger-ghost"
          onClick={() => onDelete(event)}
        >
          Excluir
        </button>
      </div>
    </article>
  );
}