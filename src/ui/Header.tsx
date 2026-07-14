type HeaderProps = {
  activeItem: "new-check" | "calibration";
  onNewCheck: () => void;
  onCalibration: () => void;
};

export function Header({ activeItem, onNewCheck, onCalibration }: HeaderProps) {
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
        <button
          className={`nav-item ${activeItem === "new-check" ? "nav-item-active" : ""}`}
          type="button"
          onClick={onNewCheck}
        >
          Nuovo controllo
        </button>
        <button
          className={`nav-item ${activeItem === "calibration" ? "nav-item-active" : ""}`}
          type="button"
          onClick={onCalibration}
        >
          Calibrazione
        </button>
      </nav>
    </header>
  );
}
