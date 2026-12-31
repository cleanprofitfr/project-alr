import { useState } from "react";
import "./App.css";

const modules = [
  ["dashboard", "Tablou de bord", "⌂"],
  ["employees", "Angajați", "♙"],
  ["teams", "Echipe", "♧"],
  ["locations", "Locații", "⌖"],
  ["schedule", "Program", "▦"],
  ["missions", "Misiuni", "✓"],
  ["absences", "Absențe", "◷"],
  ["clients", "Clienți", "♧"],
  ["quotes", "Devize", "▤"],
  ["reports", "Rapoarte", "▥"],
];

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  const current = modules.find((item) => item[0] === page);

  return (
    <div className="app">
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="logo">ALR</div>
          <div>
            <strong>Project ALR</strong>
            <small>Business Management</small>
          </div>
        </div>

        <p className="menu-title">MENIU PRINCIPAL</p>

        {modules.map(([id, name, icon]) => (
          <button
            key={id}
            className={page === id ? "nav active" : "nav"}
            onClick={() => {
              setPage(id);
              setMenuOpen(false);
            }}
          >
            <span>{icon}</span>
            {name}
          </button>
        ))}
      </aside>

      <main className="main">
        <header className="topbar">
          <button
            className="menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            ☰
          </button>
          <h2>{current[1]}</h2>
          <div className="avatar">A</div>
        </header>

        <section className="content">
          <div className="welcome">
            <p>SPAȚIUL FIRMEI</p>
            <h1>Bine ai venit!</h1>
            <span>Gestionează întreaga activitate într-un singur loc.</span>
          </div>

          {page === "dashboard" ? (
            <>
              <h3>Activitatea firmei</h3>

              <div className="stats">
                {["Angajați", "Locații", "Ture astăzi", "Misiuni"].map(
                  (name) => (
                    <div className="card" key={name}>
                      <span>{name}</span>
                      <strong>—</strong>
                      <small>Datele vor apărea aici</small>
                    </div>
                  )
                )}
              </div>

              <h3>Modulele platformei</h3>

              <div className="modules">
                {modules.slice(1).map(([id, name, icon]) => (
                  <button
                    className="module"
                    key={id}
                    onClick={() => setPage(id)}
                  >
                    <span>{icon}</span>
                    {name}
                    <b>→</b>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="card page-card">
              <h3>{current[1]}</h3>
              <p>Acest modul va fi dezvoltat în etapa următoare.</p>
              <button onClick={() => setPage("dashboard")}>
                Înapoi la tabloul de bord
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}