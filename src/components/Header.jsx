export default function Header({ onNewEvent }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div>
          <h1>📅 Eventos</h1>
          <p className="subtitle">Organize seus eventos com facilidade</p>
        </div>
        <button className="btn btn-primary" onClick={onNewEvent}>
          + Novo evento
        </button>
      </div>
    </header>
  );
}