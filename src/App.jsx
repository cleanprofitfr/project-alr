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
      ["vatRate", "Taux de TVA", "select", true, ["20", "10", "5.5", "0"]],
      ["companyName", "Nom de votre entreprise", "text"],
      ["companyLogo", "Logo de votre entreprise", "file"],
      ["photos", "Photos à joindre au devis (max. 4)", "files"],
      ["companyAddress", "Adresse de votre entreprise", "textarea"],
      ["companyEmail", "E-mail de votre entreprise", "email"],
      ["companyPhone", "Téléphone de votre entreprise", "tel"],
      ["clientAddress", "Adresse du client", "textarea"],
      ["status", "Statut", "select", true, ["Brouillon", "Envoyé", "Accepté", "Refusé"]],
    ],
    summary: (x) => `${x.number} · ${x.client}`,
    subtitle: (x) => {
      const rate = Number(x.vatRate ?? 20);
      const ht = Number(x.amount || 0);
      return `${ht.toFixed(2)} € HT · ${(ht * rate / 100).toFixed(2)} € TVA · ${(ht * (1 + rate / 100)).toFixed(2)} € TTC · ${x.status || "Brouillon"}`;
    },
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
      {type === "file" ? (
        <>
          <input
            id={key}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              if (file.size > 2 * 1024 * 1024) {
                window.alert("Choisissez un logo de 2 Mo maximum.");
                event.target.value = "";
                return;
              }
              const reader = new FileReader();
              reader.onload = () => onChange(key, reader.result);
              reader.readAsDataURL(file);
            }}
          />
          {value && <img className="logo-preview" src={value} alt="Aperçu du logo" />}
          {value && <button type="button" className="secondary-button logo-remove" onClick={() => onChange(key, "")}>Retirer le logo</button>}
        </>
      ) : type === "files" ? (
        <>
          <input
            id={key}
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => {
              const selected = Array.from(event.target.files || []).slice(0, 4);
              if (!selected.length) return;
              Promise.all(selected.map((file) => new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onerror = reject;
                reader.onload = () => {
                  const image = new Image();
                  image.onerror = reject;
                  image.onload = () => {
                    const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
                    const canvas = document.createElement("canvas");
                    canvas.width = Math.max(1, Math.round(image.width * scale));
                    canvas.height = Math.max(1, Math.round(image.height * scale));
                    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL("image/jpeg", 0.72));
                  };
                  image.src = reader.result;
                };
                reader.readAsDataURL(file);
              }))).then((photos) => onChange(key, photos))
                .catch(() => window.alert("Impossible de lire une des photos."));
              event.target.value = "";
            }}
          />
          <small>Jusqu'à 4 photos. Elles seront optimisées pour le document PDF.</small>
          {Array.isArray(value) && value.length > 0 && (
            <div className="photo-previews">
              {value.map((photo, index) => (
                <div className="photo-preview" key={index}>
                  <img src={photo} alt={`Photo ${index + 1}`} />
                  <button type="button" onClick={() => onChange(key, value.filter((_, i) => i !== index))} aria-label={`Retirer la photo ${index + 1}`}>×</button>
                </div>
              ))}
            </div>
          )}
        </>
      ) : type === "textarea" ? <textarea {...common} rows="3" /> :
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

  const downloadQuotePdf = (quote) => {
    const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[char]));
    const ht = Number(quote.amount || 0);
    const rate = Number(quote.vatRate ?? 20);
    const vat = ht * rate / 100;
    const ttc = ht + vat;
    const money = (value) => `${value.toFixed(2).replace(".", ",")} €`;
    const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Devis ${escapeHtml(quote.number)}</title>
      <style>
        body{font-family:Arial,sans-serif;color:#172b4d;margin:38px;line-height:1.45}
        .top{background:#123b70;color:#fff;padding:24px;border-radius:12px}
        h1{margin:0 0 5px;font-size:27px}.muted{color:#718198}
        .row{display:flex;justify-content:space-between;gap:25px;margin:28px 0}
        .box{width:48%}.label{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#718198}
        table{width:100%;border-collapse:collapse;margin-top:30px}
        th{background:#edf4ff;text-align:left;color:#173b68}
        th,td{padding:13px;border-bottom:1px solid #e2e8f0}
        .right{text-align:right}.totals{margin:25px 0 0 auto;width:300px}
        .total{font-size:20px;font-weight:bold;color:#1769dc;border-top:2px solid #1769dc}
        .footer{margin-top:55px;border-top:1px solid #dfe7f1;padding-top:15px;color:#718198;font-size:11px}
        @media print{body{margin:18mm}.top{print-color-adjust:exact;-webkit-print-color-adjust:exact}th{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
      </style></head><body>
      <div class="top">${quote.companyLogo ? `<img src="${quote.companyLogo}" alt="Logo" style="max-width:130px;max-height:70px;object-fit:contain;display:block;margin-bottom:12px">` : ""}<h1>${escapeHtml(quote.companyName || "Votre entreprise")}</h1>
      <div>${escapeHtml(quote.companyAddress || "")}</div>
      <div>${escapeHtml(quote.companyPhone || "")} ${escapeHtml(quote.companyEmail || "")}</div></div>
      <div class="row"><div class="box"><div class="label">Devis</div><h2>${escapeHtml(quote.number)}</h2><div>Date : ${escapeHtml(quote.date)}</div><div>Statut : ${escapeHtml(quote.status)}</div></div>
      <div class="box"><div class="label">Client</div><h2>${escapeHtml(quote.client)}</h2><div>${escapeHtml(quote.clientAddress || "")}</div></div></div>
      <table><thead><tr><th>Prestation</th><th class="right">Montant HT</th></tr></thead>
      <tbody><tr><td>${escapeHtml(quote.description)}</td><td class="right">${money(ht)}</td></tr></tbody></table>
      ${Array.isArray(quote.photos) && quote.photos.length ? `<h3 style="margin-top:32px;color:#173b68">Photos jointes</h3><div style="display:flex;flex-wrap:wrap;gap:12px">${quote.photos.map((photo, index) => `<img src="${photo}" alt="Photo ${index + 1}" style="width:46%;max-height:230px;object-fit:contain;border:1px solid #dfe7f1;border-radius:8px;padding:4px">`).join("")}</div>` : ""}
      <div class="totals"><table><tr><td>Total HT</td><td class="right">${money(ht)}</td></tr>
      <tr><td>TVA (${rate.toString().replace(".", ",")} %)</td><td class="right">${money(vat)}</td></tr>
      <tr class="total"><td>Total TTC</td><td class="right">${money(ttc)}</td></tr></table></div>
      <div class="footer">Bon pour accord – Date et signature du client : ______________________________</div>
      <script>window.onload=()=>window.print();</script></body></html>`;
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      setNotice("Autorisez les fenêtres pop-up pour télécharger le PDF.");
      return;
    }
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  };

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
                        {page === "quotes" && <button className="primary-button" onClick={() => downloadQuotePdf(item)}>PDF</button>}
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
            {page === "quotes" && <p className="vat-note">Le taux de TVA est à sélectionner selon la situation fiscale applicable à votre entreprise et à la prestation.</p>}
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setEditing(null)}>Annuler</button><button type="submit" className="primary-button">Enregistrer</button></div>
          </form>
        </div>
      )}
      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  );
}
