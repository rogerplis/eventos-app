import PersonCard from './PersonCard';

export default function PersonList({ people, onEdit, onDelete }) {
  if (people.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-icon">👥</p>
        <h2>Nenhuma pessoa ainda</h2>
        <p>Cadastre a primeira pessoa clicando em “+ Nova pessoa”.</p>
      </div>
    );
  }

  return (
    <section className="event-grid">
      {people.map((person) => (
        <PersonCard
          key={person.id}
          person={person}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </section>
  );
}