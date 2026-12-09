import { formatDate } from '../utils/format';

export default function PersonCard({ person, onEdit, onDelete }) {
  return (
    <article className="card person-card">
      <div className="card-body">
        <h3 className="card-title">{person.name}</h3>

        {person.email && (
          <p className="card-meta">✉️ {person.email}</p>
        )}
        {person.phone && (
          <p className="card-meta">📞 {person.phone}</p>
        )}
        {person.birthDate && (
          <p className="card-meta">🎂 {formatDate(person.birthDate)}</p>
        )}
        {person.notes && (
          <p className="card-description">{person.notes}</p>
        )}
      </div>

      <div className="card-actions">
        <button className="btn btn-ghost" onClick={() => onEdit(person)}>
          Editar
        </button>
        <button
          className="btn btn-danger-ghost"
          onClick={() => onDelete(person)}
        >
          Excluir
        </button>
      </div>
    </article>
  );
}