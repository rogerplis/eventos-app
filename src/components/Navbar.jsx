export default function Navbar({ onNewEvent }) {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <div className="navbar-logo" aria-hidden="true">📅</div>
          <span className="navbar-title">Eventos</span>
        </div>
        <button className="btn btn-primary" onClick={onNewEvent}>
          + Novo evento
        </button>
      </div>
    </nav>
  );
}