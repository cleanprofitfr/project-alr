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
  ["invoices", "Factures", "▧"],
  ["stock", "Stock et matériel", "▣"],
  ["reports", "Rapports", "▥"],
  ["company", "Profil de l'entreprise", "◉"],
];

const emptyData = {
  employees: [], teams: [], locations: [], schedule: [], missions: [],
  absences: [], clients: [], quotes: [], invoices: [], stock: [],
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
      ["paymentTerms", "Conditions de paiement", "text"],
      ["validity", "Validité du devis", "text"],
      ["status", "Statut", "select", true, ["Brouillon", "Envoyé", "Accepté", "Refusé"]],
    ],
    summary: (x) => `${x.number} · ${x.client}`,
    subtitle: (x) => {
      const rate = Number(x.vatRate ?? 20);
      const ht = Number(x.amount || 0);
      return `${ht.toFixed(2)} € HT · ${(ht * rate / 100).toFixed(2)} € TVA · ${(ht * (1 + rate / 100)).toFixed(2)} € TTC · ${x.status || "Brouillon"}`;
    },
  },
  invoices: {
    singular: "une facture",
    fields: [
      ["number", "Numéro de facture", "text", true],
      ["client", "Client", "text", true],
      ["clientAddress", "Adresse du client", "textarea"],
      ["date", "Date de facture", "date", true],
      ["dueDate", "Date d'échéance", "date"],
      ["description", "Prestation / détail", "textarea", true],
      ["amount", "Montant HT (€)", "number", true],
      ["vatRate", "Taux de TVA", "select", true, ["20", "10", "5.5", "0"]],
      ["status", "Statut", "select", true, ["Brouillon", "Envoyée", "Payée", "En retard"]],
      ["paymentMethod", "Mode de paiement", "select", false, ["Virement", "Carte bancaire", "Chèque", "Espèces", "Autre"]],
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

const emptyCompanyProfile = {
  name: "", siret: "", address: "", postalCode: "", city: "",
  phone: "", email: "", vatNumber: "", iban: "", logo: "",
};

function readCompanyProfile() {
  try {
    return { ...emptyCompanyProfile, ...JSON.parse(localStorage.getItem("alr-company-profile-v1") || "{}") };
  } catch {
    return { ...emptyCompanyProfile };
  }
}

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
  const [companyProfile, setCompanyProfile] = useState(readCompanyProfile);
  const [profileForm, setProfileForm] = useState(readCompanyProfile);
  const [profileEditing, setProfileEditing] = useState(false);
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
    localStorage.setItem("alr-company-profile-v1", JSON.stringify(companyProfile));
  }, [companyProfile]);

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

  const saveCompanyProfile = (event) => {
    event.preventDefault();
    setCompanyProfile({ ...emptyCompanyProfile, ...profileForm });
    setProfileEditing(false);
    setNotice("Profil de l'entreprise enregistré sur cet appareil.");
  };

  const startAdd = () => {
    setEditing("new");
    setForm(page === "quotes" ? {
      date: today(),
      status: "Brouillon",
      vatRate: "20",
      number: (() => {
        const prefix = `ALR-${today().replaceAll("-", "")}-`;
        const used = data.quotes.map((quote) => quote.number || "");
        let sequence = 1;
        while (used.includes(`${prefix}${String(sequence).padStart(3, "0")}`)) sequence += 1;
        return `${prefix}${String(sequence).padStart(3, "0")}`;
      })(),
    } :
      page === "invoices" ? {
        date: today(),
        status: "Brouillon",
        vatRate: "20",
        number: (() => {
          const prefix = `ALR-F-${today().replaceAll("-", "")}-`;
          const used = data.invoices.map((invoice) => invoice.number || "");
          let sequence = 1;
          while (used.includes(`${prefix}${String(sequence).padStart(3, "0")}`)) sequence += 1;
          return `${prefix}${String(sequence).padStart(3, "0")}`;
        })(),
      } :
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
    if (page === "quotes" || page === "invoices" || page === "stock") {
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
    const photosHtml = Array.isArray(quote.photos) && quote.photos.length
      ? `<section class="photos"><h2>Photos de la prestation</h2><div class="photo-grid">${quote.photos.map((photo, index) => `<img src="${photo}" alt="Photo ${index + 1}">`).join("")}</div></section>`
      : "";
    const companyName = quote.companyName || companyProfile.name || "Votre entreprise";
    const companyAddress = quote.companyAddress || [companyProfile.address, [companyProfile.postalCode, companyProfile.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
    const companyPhone = quote.companyPhone || companyProfile.phone || "";
    const companyEmail = quote.companyEmail || companyProfile.email || "";
    const companyLogo = quote.companyLogo || companyProfile.logo || "";
    const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Devis ${escapeHtml(quote.number)}</title>
      <style>
        *{box-sizing:border-box}
        body{font-family:Arial,Helvetica,sans-serif;color:#172b4d;margin:0;padding:34px;background:#fff;line-height:1.45;font-size:12px}
        .document{max-width:900px;margin:0 auto}
        .brand-row{display:flex;align-items:center;justify-content:space-between;gap:24px;padding-bottom:22px;border-bottom:2px solid #1769dc}
        .brand-logo{max-width:170px;max-height:92px;object-fit:contain;display:block}.alr-mark{width:170px;height:76px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;color:#1769dc}.alr-mark span{font-size:38px;line-height:1;font-weight:800;letter-spacing:2px}.alr-mark small{font-size:9px;letter-spacing:2px;font-weight:bold;color:#6b7d94}
        .company{margin-left:auto;text-align:right;color:#52647b;font-size:11px;line-height:1.65}
        .company strong{display:block;color:#173b68;font-size:18px;margin-bottom:3px}
        .document-title{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin:25px 0 18px}
        h1{font-size:28px;letter-spacing:1px;color:#173b68;margin:0}
        .quote-meta{text-align:right;color:#61738a;line-height:1.7}
        .quote-number{display:inline-block;padding:7px 12px;border-radius:20px;background:#edf4ff;color:#1769dc;font-weight:bold}
        .info-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:18px 0 24px}
        .info-box{padding:15px 16px;border:1px solid #dfe7f1;border-radius:10px;min-height:88px}
        .eyebrow{font-size:9px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;color:#7a8ba1;margin-bottom:8px}
        .info-box strong{display:block;font-size:14px;color:#173b68;margin-bottom:5px}
        .info-box p{margin:2px 0;color:#52647b;white-space:pre-line}
        table{width:100%;border-collapse:collapse;margin:18px 0}
        th{background:#edf4ff;color:#173b68;text-align:left;font-size:11px}
        th,td{padding:12px 11px;border-bottom:1px solid #e1e8f1}
        .right{text-align:right}
        .photos{margin:25px 0}
        .photos h2{font-size:14px;color:#173b68;margin:0 0 12px}
        .photo-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
        .photo-grid img{width:100%;height:175px;object-fit:contain;border:1px solid #dfe7f1;border-radius:8px;padding:4px}
        .totals-wrap{display:flex;justify-content:flex-end;margin:18px 0}
        .totals{width:310px;margin:0}
        .totals td{padding:9px 10px}
        .grand-total td{background:#1769dc;color:#fff;font-size:18px;font-weight:bold;border:0;padding:13px 10px}
        .bottom-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:25px;padding-top:18px;border-top:1px solid #dfe7f1}
        .bottom-grid h2{font-size:12px;color:#173b68;margin:0 0 8px}
        .bottom-grid p{margin:3px 0;color:#52647b}
        .signature-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:25px}
        .signature{border:1px solid #d8e1ed;border-radius:9px;padding:12px;min-height:105px}
        .signature strong{display:block;color:#173b68;margin-bottom:8px}
        .signature-line{height:55px;border-bottom:1px solid #aebaca}
        .footer{margin-top:20px;text-align:center;color:#8a98a9;font-size:9px}
        @page{size:A4;margin:12mm}
        @media print{body{padding:0}.document{max-width:none}.brand-row{break-inside:avoid}.info-grid,.bottom-grid,.signature-grid{break-inside:avoid}.photo-grid img{break-inside:avoid}}
      </style></head><body><main class="document">
      <header class="brand-row">
        ${companyLogo ? `<img class="brand-logo" src="${companyLogo}" alt="Logo de l'entreprise">` : `<div class="alr-mark"><span>ALR</span><small>SERVICES</small></div>`}
        <div class="company">
          <strong>${escapeHtml(companyName)}</strong>
          ${escapeHtml(companyAddress)}<br>
          ${escapeHtml(companyPhone)}${companyPhone && companyEmail ? " · " : ""}${escapeHtml(companyEmail)}
          ${companyProfile.siret ? `<br>SIRET : ${escapeHtml(companyProfile.siret)}` : ""}
          ${companyProfile.vatNumber ? `<br>TVA : ${escapeHtml(companyProfile.vatNumber)}` : ""}
        </div>
      </header>
      <section class="document-title">
        <h1>DEVIS</h1>
        <div class="quote-meta"><span class="quote-number">N° ${escapeHtml(quote.number || "—")}</span><br>
          Date : ${escapeHtml(quote.date || "—")}<br>Statut : ${escapeHtml(quote.status || "Brouillon")}
        </div>
      </section>
      <section class="info-grid">
        <div class="info-box"><div class="eyebrow">Client</div><strong>${escapeHtml(quote.client || "—")}</strong><p>${escapeHtml(quote.clientAddress || "")}</p></div>
        <div class="info-box"><div class="eyebrow">Détail de la prestation</div><strong>${escapeHtml(quote.description || "—")}</strong><p>Prestation proposée par ${escapeHtml(companyName)}</p></div>
      </section>
      <table><thead><tr><th>Prestation</th><th class="right">Quantité</th><th class="right">Prix unitaire HT</th><th class="right">Montant HT</th></tr></thead>
      <tbody><tr><td>${escapeHtml(quote.description || "Prestation")}</td><td class="right">1</td><td class="right">${money(ht)}</td><td class="right">${money(ht)}</td></tr></tbody></table>
      ${photosHtml}
      <section class="totals-wrap"><table class="totals">
        <tr><td>Total HT</td><td class="right">${money(ht)}</td></tr>
        <tr><td>TVA (${rate.toString().replace(".", ",")} %)</td><td class="right">${money(vat)}</td></tr>
        <tr class="grand-total"><td>Total TTC</td><td class="right">${money(ttc)}</td></tr>
      </table></section>
      <section class="bottom-grid">
        <div><h2>Conditions de paiement</h2><p>${escapeHtml(quote.paymentTerms || "Modalités de paiement à convenir.")}</p></div>
        <div><h2>Informations complémentaires</h2><p>Devis valable ${escapeHtml(quote.validity || "30 jours")} à compter de sa date d'émission.</p><p>Les prestations seront réalisées selon les modalités convenues avec le client.</p></div>
      </section>
      <section class="signature-grid">
        <div class="signature"><strong>Bon pour accord</strong><div>Date et signature du client :</div><div class="signature-line"></div></div>
        <div class="signature"><strong>Signature et cachet de l'entreprise</strong><div class="signature-line"></div></div>
      </section>
      <div class="footer">${escapeHtml(companyName)} · Document généré avec ALR</div>
      <script>window.onload=()=>window.print();</script>
      </main></body></html>`;
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      setNotice("Autorisez les fenêtres pop-up pour télécharger le PDF.");
      return;
    }
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const downloadInvoicePdf = (invoice) => {
    const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[char]));
    const ht = Number(invoice.amount || 0);
    const rate = Number(invoice.vatRate ?? 20);
    const vat = ht * rate / 100;
    const ttc = ht + vat;
    const money = (value) => `${value.toFixed(2).replace(".", ",")} €`;
    const companyName = companyProfile.name || "Votre entreprise";
    const companyAddress = [companyProfile.address, [companyProfile.postalCode, companyProfile.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
    const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Facture ${escapeHtml(invoice.number)}</title>
      <style>
        *{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#172b4d;margin:0;padding:34px;background:#fff;line-height:1.45;font-size:12px}
        .document{max-width:900px;margin:0 auto}.brand-row{display:flex;align-items:center;justify-content:space-between;gap:24px;padding-bottom:22px;border-bottom:2px solid #1769dc}
        .brand-logo{max-width:170px;max-height:92px;object-fit:contain;display:block}.alr-mark{width:170px;height:76px;display:flex;flex-direction:column;justify-content:center;color:#1769dc}
        .alr-mark span{font-size:38px;line-height:1;font-weight:800;letter-spacing:2px}.alr-mark small{font-size:9px;letter-spacing:2px;font-weight:bold;color:#6b7d94}
        .company{margin-left:auto;text-align:right;color:#52647b;font-size:11px;line-height:1.65}.company strong{display:block;color:#173b68;font-size:18px;margin-bottom:3px}
        .title{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin:25px 0 18px}h1{font-size:28px;letter-spacing:1px;color:#173b68;margin:0}
        .meta{text-align:right;color:#61738a;line-height:1.7}.pill{display:inline-block;padding:7px 12px;border-radius:20px;background:#edf4ff;color:#1769dc;font-weight:bold}
        .info{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:18px 0 24px}.box{padding:15px 16px;border:1px solid #dfe7f1;border-radius:10px;min-height:88px}
        .eyebrow{font-size:9px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;color:#7a8ba1;margin-bottom:8px}.box strong{display:block;font-size:14px;color:#173b68;margin-bottom:5px}
        table{width:100%;border-collapse:collapse;margin:18px 0}th{background:#edf4ff;color:#173b68;text-align:left;font-size:11px}th,td{padding:12px 11px;border-bottom:1px solid #e1e8f1}.right{text-align:right}
        .totals{width:310px;margin:18px 0 18px auto}.totals td{padding:9px 10px}.grand td{background:#1769dc;color:#fff;font-size:18px;font-weight:bold;border:0;padding:13px 10px}
        .payment{margin-top:30px;padding:15px;border:1px solid #dfe7f1;border-radius:9px;color:#52647b}.payment strong{color:#173b68}
        .footer{margin-top:35px;text-align:center;color:#8a98a9;font-size:9px}
        @page{size:A4;margin:12mm}@media print{body{padding:0}.document{max-width:none}.brand-row,.info,.payment{break-inside:avoid}}
      </style></head><body><main class="document">
      <header class="brand-row">
        ${companyProfile.logo ? `<img class="brand-logo" src="${companyProfile.logo}" alt="Logo de l'entreprise">` : `<div class="alr-mark"><span>ALR</span><small>SERVICES</small></div>`}
        <div class="company"><strong>${escapeHtml(companyName)}</strong>${escapeHtml(companyAddress)}<br>
          ${escapeHtml(companyProfile.phone || "")}${companyProfile.phone && companyProfile.email ? " · " : ""}${escapeHtml(companyProfile.email || "")}
          ${companyProfile.siret ? `<br>SIRET : ${escapeHtml(companyProfile.siret)}` : ""}${companyProfile.vatNumber ? `<br>TVA : ${escapeHtml(companyProfile.vatNumber)}` : ""}
        </div>
      </header>
      <section class="title"><h1>FACTURE</h1><div class="meta"><span class="pill">N° ${escapeHtml(invoice.number)}</span><br>Date : ${escapeHtml(invoice.date)}<br>Échéance : ${escapeHtml(invoice.dueDate || "—")}<br>Statut : ${escapeHtml(invoice.status)}</div></section>
      <section class="info"><div class="box"><div class="eyebrow">Facturé à</div><strong>${escapeHtml(invoice.client)}</strong>${escapeHtml(invoice.clientAddress || "")}</div>
      <div class="box"><div class="eyebrow">Prestation</div><strong>${escapeHtml(invoice.description)}</strong></div></section>
      <table><thead><tr><th>Désignation</th><th class="right">Quantité</th><th class="right">Prix unitaire HT</th><th class="right">Total HT</th></tr></thead>
      <tbody><tr><td>${escapeHtml(invoice.description)}</td><td class="right">1</td><td class="right">${money(ht)}</td><td class="right">${money(ht)}</td></tr></tbody></table>
      <table class="totals"><tr><td>Total HT</td><td class="right">${money(ht)}</td></tr><tr><td>TVA (${rate.toString().replace(".", ",")} %)</td><td class="right">${money(vat)}</td></tr><tr class="grand"><td>Total TTC</td><td class="right">${money(ttc)}</td></tr></table>
      <div class="payment"><strong>Règlement</strong><br>Mode de paiement : ${escapeHtml(invoice.paymentMethod || "À convenir")}<br>
      ${companyProfile.iban ? `IBAN : ${escapeHtml(companyProfile.iban)}` : "Coordonnées de paiement à communiquer."}<br>
      Date d'échéance : ${escapeHtml(invoice.dueDate || "À préciser")}</div>
      <div class="footer">${escapeHtml(companyName)} · Facture générée avec ALR</div>
      <script>window.onload=()=>window.print();</script></main></body></html>`;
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
          ) : page === "company" ? (
            <div className="company-profile card">
              <div className="profile-heading">
                <div>
                  <h3>Profil de l'entreprise</h3>
                  <p>Renseignez ces informations une seule fois. Elles seront reprises automatiquement dans vos prochains devis PDF.</p>
                </div>
                {!profileEditing && <button className="primary-button" onClick={() => { setProfileForm({ ...companyProfile }); setProfileEditing(true); }}>Modifier le profil</button>}
              </div>
              {profileEditing ? (
                <form onSubmit={saveCompanyProfile}>
                  <div className="profile-form-grid">
                    {[
                      ["name", "Nom de l'entreprise", "text", true],
                      ["logo", "Logo de l'entreprise", "file"],
                      ["siret", "SIRET", "text"],
                      ["address", "Adresse", "textarea"],
                      ["postalCode", "Code postal", "text"],
                      ["city", "Ville", "text"],
                      ["phone", "Téléphone", "tel"],
                      ["email", "E-mail", "email"],
                      ["vatNumber", "TVA intracommunautaire", "text"],
                      ["iban", "IBAN", "text"],
                    ].map((field) => (
                      <Field key={field[0]} field={field} value={profileForm[field[0]]} onChange={(key, value) => setProfileForm((old) => ({ ...old, [key]: value }))} />
                    ))}
                  </div>
                  <p className="vat-note">Ces informations sont actuellement enregistrées dans le stockage local de ce navigateur. Elles ne sont pas encore synchronisées entre plusieurs appareils ou utilisateurs.</p>
                  <div className="modal-actions">
                    <button type="button" className="secondary-button" onClick={() => setProfileEditing(false)}>Annuler</button>
                    <button type="submit" className="primary-button">Enregistrer le profil</button>
                  </div>
                </form>
              ) : (
                <div className="profile-summary">
                  <div className="profile-logo-box">
                    {companyProfile.logo ? <img src={companyProfile.logo} alt="Logo de l'entreprise" /> : <div className="alr-mark"><span>ALR</span><small>SERVICES</small></div>}
                  </div>
                  <div className="profile-details">
                    <h4>{companyProfile.name || "Nom de l'entreprise non renseigné"}</h4>
                    <p>{companyProfile.siret ? `SIRET : ${companyProfile.siret}` : "SIRET non renseigné"}</p>
                    <p>{[companyProfile.address, companyProfile.postalCode, companyProfile.city].filter(Boolean).join(", ") || "Adresse non renseignée"}</p>
                    <p>{[companyProfile.phone, companyProfile.email].filter(Boolean).join(" · ") || "Coordonnées non renseignées"}</p>
                    <p>{companyProfile.vatNumber ? `TVA : ${companyProfile.vatNumber}` : "Numéro de TVA non renseigné"}</p>
                    <p>{companyProfile.iban ? `IBAN : ${companyProfile.iban}` : "IBAN non renseigné"}</p>
                  </div>
                </div>
              )}
            </div>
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
                        {page === "invoices" && <button className="primary-button" onClick={() => downloadInvoicePdf(item)}>PDF</button>}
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
            {(page === "quotes" || page === "invoices") && <p className="vat-note">Le logo et les coordonnées du profil de l'entreprise seront repris dans le PDF. Le numéro est proposé automatiquement et reste modifiable. Vérifiez le taux de TVA applicable avant émission.</p>}
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setEditing(null)}>Annuler</button><button type="submit" className="primary-button">Enregistrer</button></div>
          </form>
        </div>
      )}
      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  );
}
