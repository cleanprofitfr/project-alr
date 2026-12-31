
import { useEffect, useState } from "react";
import "./App.css";

const modules = [
  ["dashboard", "Tableau de bord", "⌂"],
  ["employees", "Employés", "♙"],
  ["teams", "Équipes", "♧"],
  ["locations", "Sites", "⌖"],
  ["schedule", "Planning", "▦"],
  ["missions", "Missions", "✓"],
  ["absences", "Absences et retards", "◷"],
  ["clients", "Clients", "♧"],
  ["quotes", "Devis", "▤"],
  ["reports", "Rapports", "▥"],
];

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  const current = modules.find((item) => item[0] === page);

  useEffect(() => {
    document.documentElement.lang = "fr-FR";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const navigateTo = (id) => {
    setPage(id);
    setMenuOpen(false);
  };

  return (
    <div className="app" lang="fr-FR">

      {/* OVERLAY */}
      {menuOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Fermer le menu"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>

        <div className="brand">
          <div className="brand-info">
            <div className="logo">ALR</div>
            <div>
              <strong>Project ALR</strong>
              <small>Gestion des entreprises</small>
            </div>
          </div>

          <button
            className="sidebar-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Fermer le menu"
          >
            ×
          </button>
        </div>

        <p className="menu-title">MENU PRINCIPAL</p>

        {modules.map(([id, name, icon]) => (
          <button
            key={id}
            className={page === id ? "nav active" : "nav"}
            onClick={() => navigateTo(id)}
          >
            <span>{icon}</span>
            {name}
          </button>
        ))}
      </aside>

      {/* MAIN */}
      <main className="main">

        <header className="topbar">

          {/* MENU BUTTON */}
          <button
            className="menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Ouvrir le menu"
            aria-expanded={menuOpen}
          >
            ☰
          </button>

          {/* PAGE TITLE */}
          <h2>{current[1]}</h2>

          {/* MODULE CLOSE BUTTON */}
          {page !== "dashboard" && (
            <button
              className="module-close"
              onClick={() => navigateTo("dashboard")}
              aria-label="Retour au tableau de bord"
              title="Retour au tableau de bord"
            >
              ×
            </button>
          )}

          <div className="avatar">A</div>

        </header>

        {/* CONTENT */}
        <section className="content">

          <div className="welcome">
            <p>ESPACE ENTREPRISE</p>
            <h1>Bienvenue !</h1>
            <span>
              Gérez toute votre activité depuis un seul endroit.
            </span>
          </div>

          {page === "dashboard" ? (
            <>
              <h3>Activité de l'entreprise</h3>

              <div className="stats">
                {[
                  "Employés",
                  "Sites",
                  "Interventions aujourd'hui",
                  "Missions",
                ].map((name) => (
                  <div className="card" key={name}>
                    <span>{name}</span>
                    <strong>—</strong>
                    <small>Les données apparaîtront ici</small>
                  </div>
                ))}
              </div>

              <h3>Modules de la plateforme</h3>

              <div className="modules">
                {modules.slice(1).map(([id, name, icon]) => (
                  <button
                    className="module"
                    key={id}
                    onClick={() => navigateTo(id)}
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

              <p>
                Ce module sera développé lors de la prochaine étape.
              </p>

              <button onClick={() => navigateTo("dashboard")}>
                Retour au tableau de bord
              </button>
            </div>
          )}

        </section>
      </main>
    </div>
  );
}
