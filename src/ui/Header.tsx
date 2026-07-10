const navItems = ["Nuovo controllo", "Storico", "Calibrazione"];

export function Header() {
  return (
    <header className="site-header" aria-label="Brand Guardian navigation">
      <div className="brand-mark" aria-label="Brand Guardian">
        <span className="brand-symbol">BG</span>
        <div>
          <p className="brand-name">Brand Guardian</p>
          <p className="brand-payoff">Controlla prima di pubblicare.</p>
        </div>
      </div>
      <nav className="main-nav" aria-label="Sezioni principali">
        {navItems.map((item) => (
          <button key={item} className="nav-item" type="button">
            {item}
          </button>
        ))}
      </nav>
    </header>
  );
}