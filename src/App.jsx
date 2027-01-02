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
      
