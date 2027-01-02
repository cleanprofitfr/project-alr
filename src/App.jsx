import { useEffect, useMemo, useState } from "react";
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
  ["stock", "Stock et matériel", "▣"],
  ["reports", "Rapports", "▥"],
];

const emptyData = {
  employees: [], teams: [], locations: [], schedule: [], missions: [],
  absences: [], clients: [], quotes: [], stock: [],
};

const definitions = {
  employees: {
    singular: "un employé",
    fields: [
      ["firstName", "Prénom", "text", true],
      ["lastName", "Nom", "text", true],
      ["phone", "Téléphone", "tel"],
      ["email", "E-mail", "email"],
      ["role", "Fonction", "text"],
      ["location", "Site de travail", "text"],
      ["status", "Statut", "select", true, ["Actif", "Inactif"]],
      ["notes", "Notes", "textarea"],
    ],
    summary: (x) => [x.firstName, x.lastName].filter(Boolean).join(" "),
    subtitle: (x) => [x.role, x.location, x.phone].filter(Boolean).join(" · "),
  },
  teams: {
    singular: "une équipe",
    fields: [
      ["name", "Nom de l'équipe", "text", true],
      ["manager", "Responsable", "text"],
      ["members", "Membres (noms)", "textarea"],
      ["location", "Site principal", "text"],
      ["notes", "Notes", "textarea"],
    ],
    summary: (x) => x.name,
    subtitle: (x) => [x.manager, x.location].filter(Boolean).join(" · "),
  },
  locations: {
    singular: "un site",
    fields: [
      ["name", "Nom du site", "text", true],
      ["address", "Adresse", "text", true],
      ["contact", "Responsable sur place", "text"],
      ["phone", "Téléphone", "tel"],
      ["access", "Accès / consignes", "textarea"],
      ["schedule", "Horaires", "text"],
      ["tasks", "Tâches et fréquence", "textarea"],
      ["products", "Produits et matériel", "textarea"],
      ["safety", "Règles de sécurité", "textarea"],
    ],
    summary: (x) => x.name,
    subtitle: (x) => [x.address, x.contact].filter(Boolean).join(" · "),
  },
  schedule: {
    singular: "un créneau",
    fields: [
      ["date", "Date", "date", true],
      ["start", "Heure de début", "time", true],
      ["end", "Heure de fin", "time"],
      ["employee", "Employé", "text", true],
      ["location", "Site", "text", true],
      ["team", "Équipe", "text"],
      ["notes", "Instructions", "textarea"],
    ],
    summary: (x) => `${x.employee || "Employé"} · ${x.location || "Site"}`,
    subtitle: (x) => `${x.date || ""} ${x.start || ""}${x.end ? "–" + x.end : ""}`,
  },
  missions: {
    singular: "une mission",
    fields: [
      ["title", "Titre de la mission", "text", true],
      ["location", "Site", "text", true],
      ["assignedTo", "Attribuée à", "text"],
      ["date", "Date", "date"],
      ["priority", "Priorité", "select", true, ["Normale", "Haute", "Urgente"]],
      ["status", "Statut", "select", true, ["À faire", "En cours", "Terminée"]],
      ["description", "Description / consignes", "textarea"],
    ],
    summary: (x) => x.title,
    subtitle: (x) => [x.location, x.assignedTo, x.date, x.status].filter(Boolean).join(" · "),
  },
  absences: {
    singular: "un signalement",
    fields: [
      ["employee", "Employé", "text", true],
      ["type", "Type", "select", true, ["Absence", "Retard"]],
      ["date", "Date", "date", true],
      ["reason", "Motif", "textarea", true],
      ["status", "Traitement", "select", true, ["À examiner", "Accepté", "Refusé", "Clôturé"]],
      ["notes", "Suivi du responsable", "textarea"],
    ],
    summary: (x) => `${x.type || "Signalement"} · ${x.employee || ""}`,
    subtitle: (x) => [x.date, x.status, x.reason].filter(Boolean).join(" · "),
  },
  clients: {
    singular: "un client",
    fields: [
      ["company", "Nom de l'entreprise / client", "text", true],
      ["contact", "Personne de contact", "text"],
      ["email", "E-mail", "email"],
      ["phone", "Téléphone", "tel"],
      ["address", "Adresse", "textarea"],
      ["notes", "Notes", "textarea"],
    ],
    summary: (x) => x.company,
    subtitle: (x) => [x.contact, x.phone, x.email].filter(Boolean).join(" · "),
  },
  quotes: {
    singular: "un devis",
    fields: [
      ["number", "Numéro du devis", "text", true],
      ["client", "Client", "text", true],
      ["date", "Date", "date", true],
      ["description", "Prestation", "textarea", true],
      ["amount", "Montant HT (€)", "number", true],
      ["status", "Statut", "select", true, ["Brouillon", "Envoyé", "Accepté", "Refusé"]],
    ],
    summary: (x) => `${x.number} · ${x.client}`,
    subtitle: (x) => `${x.amount || "0"} € HT · ${x.status || "Brouillon"}`,
  },
  stock: {
    singular: "un article",
    fields: [
      ["name", "Produit / matériel", "text", true],
      ["category", "Catégorie", "select", false, ["Consommable", "Matériel", "Équipement", "Autre"]],
      ["quantity", "Quantité", "number", true],
      ["unit", "Unité", "text"],
      ["location", "Site", "text"],
      ["responsibility", "Pris en charge par", "select", false, ["Entreprise de nettoyage", "Client"]],
      ["alert", "Seuil d'alerte", "number"],
      ["notes", "Notes", "textarea"],
    ],
    summary: (x) => x.name,
    subtitle: (x) => `${x.quantity || 0} ${x.unit || ""} · ${x.location || "Stock général"}`,
  },
};

const today = () => new Date().toISOString().slice(0, 10);
const makeId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem("alr-data-v1") || "{}");
    return { ...emptyData, ...saved };
  } catch {
    return { ...emptyData };
  }
}

function Field({ field, value, onChange }) {
  const [key, label, type, required, options] = field;
  const common = {
    id: key,
    value: value ?? "",
    required: !!required,
    onChange: (e) => onChange(key, e.target.value),
  };
  return (
    <label className="form-field" htmlFor={key}>
      <span>{label}{required ? " *" : ""}</span>
      {type === "textarea" ? <textarea {...common} rows="3" /> :
        type === "select" ? <select {...common}>
          <option value="">Sélectionner...</option>
          {(options || []).map((option) => <option key={option}>{option}</option>)}
        </select> :
        <input {...common} type={type} min={type === "number" ? "0" : undefined} step={type === "number" ? "0.01" : undefined} />}
    </label>
  );
}

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [data, setData] = useState(readSaved);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");

  const current = modules.find((item) => item[0] === page) || modules[0];
  const definition = definitions[page];

  useEffect(() => {
    document.documentElement.lang = "fr-FR";
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setEditing(null);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  useEffect(() => {
    localStorage.setItem("alr-data-v1", JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2800);
    return () => clearTimeout(timer);
  }, [notice]);

  const navigateTo = (id) => {
    setPage(id);
    setMenuOpen(false);
    setSearch("");
  };

  const startAdd = () => {
    setEditing("new");
    setForm(page === "quotes" ? { date: today(), status: "Brouillon" } :
      page === "missions" ? { date: today(), status: "À faire", priority: "Normale" } :
      page === "absences" ? { date: today(), status: "À examiner" } :
      page === "employees" ? { status: "Actif" } : {});
  };

  const startEdit = (item) => {
    setEditing(item.id);
    setForm({ ...item });
  };

  const saveItem = (event) => {
    event.preventDefault();
    const requiredFields = definition.fields.filter((f) => f[3]);
    const missing = requiredFields.some((f) => !String(form[f[0]] ?? "").trim());
    if (missing) {
      setNotice("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    const item = { ...form, id: editing === "new" ? makeId() : editing, updatedAt: new Date().toISOString() };
    if (page === "quotes" || page === "stock") {
      if (form.amount !== undefined) item.amount = Number(form.amount);
      if (form.quantity !== undefined) item.quantity = Number(form.quantity);
    }
    setData((old) => ({
      ...old,
      [page]: editing === "new"
        ? [...old[page], item]
        : old[page].map((x) => x.id === editing ? item : x),
    }));
    setEditing(null);
    setNotice(editing === "new" ? "Élément ajouté." : "Modifications enregistrées.");
  };

  const deleteItem = (item) => {
    if (!window.confirm("Supprimer cet élément ? Cette action est définitive sur cet appareil.")) return;
    setData((old) => ({ ...old, [page]: old[page].filter((x) => x.id !== item.id) }));
    setNotice("Élément supprimé.");
  };

  const rows = definition ? data[page].filter((item) =>
    JSON.stringify(item).toLowerCase().includes(search.toLowerCase())
  ) : [];

  const counts = useMemo(() => ({
    employees: data.employees.filter((x) => x.status !== "Inactif").length,
    locations: data.locations.length,
    schedule: data.schedule.filter((x) => x.date === today()).length,
    missions: data.missions.filter((x) => x.status !== "Terminée").length,
    absences: data.absences.filter((x) => x.status === "À examiner").length,
    stockAlerts: data.stock.filter((x) => x.alert !== "" && x.alert != null && Number(x.quantity) <= Number(x.alert)).length,
  }), [data]);

  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "alr-sauvegarde.json";
    link.click();
    URL.revokeObjectURL(url);
    setNotice("Sauvegarde téléchargée.");
  };

  const importData = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        setData({ ...emptyData, ...parsed });
        setNotice("Sauvegarde importée.");
      } catch {
        setNotice("Fichier de sauvegarde invalide.");
      }
      event.target.value = "";
    };
    reader.readAsText(file);
  };

  return (
    <div className="app" lang="fr-FR">
      {menuOpen && <button className="sidebar-overlay" aria-label="Fermer le menu" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-info">
            <div className="logo">ALR</div>
            <div><strong>Project ALR</strong><small>Gestion des entreprises</small></div>
          </div>
          <button className="sidebar-close" onClick={() => setMenuOpen(false)} aria-label="Fermer le menu">×</button>
        </div>
        <p className="menu-title">MENU PRINCIPAL</p>
        {modules.map(([id, name, icon]) => (
          <button key={id} className={page === id ? "nav active" : "nav"} onClick={() => navigateTo(id)}>
            <span>{icon}</span>{name}
          </button>
        ))}
        <div className="sidebar-bottom">
          <small>ALR · Prototype</small>
          <button className="nav" onClick={exportData}><span>⇩</span>Exporter les données</button>
          <label className="nav import-label"><span>⇧</span>Importer une sauvegarde<input type="file" accept="application/json" onChange={importData} /></label>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Ouvrir le menu" aria-expanded={menuOpen}>☰</button>
          <h2>{current[1]}</h2>
          {page !== "dashboard" && <button className="module-close" onClick={() => navigateTo("dashboard")} aria-label="Retour au tableau de bord" title="Retour au tableau de bord">×</button>}
          <div className="avatar">A</div>
        </header>

        <section className="content">
          <div className="welcome">
            <p>ESPACE ENTREPRISE</p>
            <h1>Bienvenue !</h1>
            <span>Gérez toute votre activité depuis un seul endroit.</span>
          </div>

          {page === "dashboard" ? (
            <>
              <h3>Activité de l'entreprise</h3>
              <div className="stats">
                {[
                  ["Employés", counts.employees],
                  ["Sites", counts.locations],
                  ["Interventions aujourd'hui", counts.schedule],
                  ["Missions en cours", counts.missions],
                ].map(([name, value]) => (
                  <button className="card stat-card" key={name} onClick={() => navigateTo(name === "Employés" ? "employees" : name === "Sites" ? "locations" : name === "Interventions aujourd'hui" ? "schedule" : "missions")}>
                    <span>{name}</span><strong>{value}</strong><small>Voir les détails →</small>
                  </button>
                ))}
              </div>

              <h3>Modules de la plateforme</h3>
              <div className="modules">
                {modules.slice(1).map(([id, name, icon]) => (
                  <button className="module" key={id} onClick={() => navigateTo(id)}>
                    <span>{icon}</span>{name}<b>→</b>
                  </button>
                ))}
              </div>
              <div className="dashboard-note">
                <strong>Suivi rapide</strong>
                <p>{counts.absences} signalement(s) à examiner · {counts.stockAlerts} alerte(s) de stock.</p>
              </div>
            </>
          ) : definition ? (
            <>
              <div className="section-heading">
                <div><h3>{current[1]}</h3><p>Gérez les informations et suivez leur évolution.</p></div>
                <button className="primary-button" onClick={startAdd}>＋ Ajouter</button>
              </div>
              <div className="toolbar">
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher..." aria-label="Rechercher" />
                <span>{rows.length} élément(s)</span>
              </div>
              {rows.length ? (
                <div className="record-list">
                  {rows.map((item) => (
                    <article className="record-card" key={item.id}>
                      <div className="record-main">
                        <div className="record-icon">{current[2]}</div>
                        <div className="record-text">
                          <strong>{definition.summary(item) || "Sans titre"}</strong>
                          <p>{definition.subtitle(item) || "Aucune information complémentaire"}</p>
                        </div>
                      </div>
                      <div className="record-actions">
                        <button className="secondary-button" onClick={() => startEdit(item)}>Modifier</button>
                        <button className="danger-button" onClick={() => deleteItem(item)}>Supprimer</button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : <div className="empty-state"><div>▤</div><h3>Aucun élément pour le moment</h3><p>Ajoutez votre premier élément pour commencer à utiliser ce module.</p><button className="primary-button" onClick={startAdd}>＋ Ajouter {definition.singular}</button></div>}
            </>
          ) : (
            <div className="card page-card"><h3>Rapports</h3>
              <p>Vue synthétique de l'activité enregistrée dans ALR.</p>
              <div className="report-grid">
                {Object.entries({ "Employés actifs": counts.employees, "Sites": counts.locations, "Créneaux aujourd'hui": counts.schedule, "Missions non terminées": counts.missions, "Signalements à examiner": counts.absences, "Alertes de stock": counts.stockAlerts }).map(([label, value]) => <div className="report-tile" key={label}><span>{label}</span><strong>{value}</strong></div>)}
              </div>
              <button className="primary-button" onClick={exportData}>Exporter les données</button>
            </div>
          )}
        </section>
      </main>

      {editing && definition && (
        <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setEditing(null); }}>
          <form className="modal" onSubmit={saveItem}>
            <div className="modal-heading"><div><p>ALR · {current[1]}</p><h2>{editing === "new" ? `Ajouter ${definition.singular}` : "Modifier l'élément"}</h2></div><button type="button" className="modal-close" onClick={() => setEditing(null)}>×</button></div>
            <div className="form-grid">
              {definition.fields.map((field) => <Field key={field[0]} field={field} value={form[field[0]]} onChange={(key, value) => setForm((old) => ({ ...old, [key]: value }))} />)}
            </div>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setEditing(null)}>Annuler</button><button type="submit" className="primary-button">Enregistrer</button></div>
          </form>
        </div>
      )}
      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  );
}
