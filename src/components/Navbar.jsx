export default function Navbar({ view, onViewChange, onNewEvent, onNewPerson }) {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <div className="navbar-logo" aria-hidden="true">📅</div>
          <span className="navbar-title">Eventos</span>
        </div>

        <div className="navbar-tabs" role="tablist">
          <button
            className={view === 'eventos' ? 'tab active' : 'tab'}
            onClick={() => onViewChange('eventos')}
            role="tab"
            aria-selected={view === 'eventos'}
          >
            Eventos
          </button>
          <button
            className={view === 'pessoas' ? 'tab active' : 'tab'}
            onClick={() => onViewChange('pessoas')}
            role="tab"
            aria-selected={view === 'pessoas'}
          >
            Pessoas
          </button>
        </div>

        <button
          className="btn btn-primary"
          onClick={view === 'pessoas' ? onNewPerson : onNewEvent}
        >
          {view === 'pessoas' ? '+ Nova pessoa' : '+ Novo evento'}
        </button>
      </div>
    </nav>
  );
}