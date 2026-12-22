function Navbar({ activeTab, onSelectTab, tabs }) {
  return (
    <header className="app-header">
      <div className="app-brand">
        <h1>Aero Navigator</h1>
        <p>Smart Flight Tracking &amp; Weather-Aware Route Planning</p>
      </div>

      <nav className="app-nav" aria-label="Primary navigation">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`nav-btn ${activeTab === tab.id ? 'nav-btn-active' : ''}`}
            onClick={() => onSelectTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </header>
  );
}

export default Navbar;
