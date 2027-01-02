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
  ["notifications", "Notificări", "🔔"],
  ["trash", "Coș de gunoi", "▤"],
  ["clients", "Clients", "♧"],
  ["quotes", "Devis", "▤"],
  ["invoices", "Factures", "▧"],
  ["stock", "Stock et matériel", "▣"],
  ["reports", "Rapports", "▥"],
  ["company", "Profil de l'entreprise", "◉"],
];

const emptyData = {
  employees: [], teams: [], locations: [], schedule: [], missions: [],
  absences: [], notifications: [], clients: [], quotes: [], invoices: [], stock: [], trash: [],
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
      ["title", "Titre de la sarcină", "text", true],
      ["location", "Locație", "text", true],
      ["assignedTo", "Angajat sau echipă responsabilă", "text", true],
      ["date", "Data executării", "date", true],
      ["startTime", "Ora de început", "time"],
      ["endTime", "Ora de sfârșit", "time"],
      ["frequency", "Frecvență", "select", false, ["O singură dată", "Zilnic", "Săptămânal", "Lunar"]],
      ["priority", "Prioritate", "select", true, ["Normală", "Importantă", "Urgentă"]],
      ["status", "Status", "select", true, ["De făcut", "În desfășurare", "Finalizată", "Întârziată"]],
      ["description", "Descriere și instrucțiuni", "textarea"],
      ["equipment", "Produse și echipamente necesare", "textarea"],
      ["checklist", "Checklist – câte o activitate pe fiecare rând", "textarea"],
      ["photos", "Fotografii pentru sarcină", "files"],
      ["notes", "Observații", "textarea"],
    ],
    summary: (x) => x.title,
    subtitle: (x) => [x.location, x.assignedTo, x.date, x.startTime && x.endTime ? `${x.startTime}–${x.endTime}` : x.startTime || x.endTime, x.status].filter(Boolean).join(" · "),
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
  notifications: {
    singular: "o notificare",
    fields: [
      ["recipient", "Angajat", "text", true],
      ["title", "Titlu", "text", true],
      ["message", "Mesaj", "textarea", true],
      ["date", "Data", "date"],
      ["status", "Stare", "select", true, ["Necitită", "Citită"]],
    ],
    summary: (x) => `${x.title || "Notificare"} · ${x.recipient || ""}`,
    subtitle: (x) => [x.date, x.message, x.status].filter(Boolean).join(" · "),
  },
  trash: {
    singular: "un element șters",
    fields: [],
    summary: (x) => x.item?.title || x.item?.name || x.item?.employee || x.item?.number || x.item?.company || x.item?.recipient || "Element șters",
    subtitle: (x) => `${x.sourceLabel || x.sourcePage} · Șters la ${new Date(x.deletedAt).toLocaleString()}`,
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
      ["paymentTerms", "Conditions de paiement", "textarea"],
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

function getCompanyInitials(name) {
  const words = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "F";
  return (words.length === 1 ? words[0].slice(0, 2) : `${words[0][0]}${words[1][0]}`).toUpperCase();
}

const emptyCompanyProfile = {
  name: "", siret: "", address: "", postalCode: "", city: "",
  phone: "", email: "", vatNumber: "", iban: "", logo: "",
  country: "FR", currency: "EUR", legalForm: "", registrationNumber: "",
  bankName: "", bic: "", documentColor: "#1769dc", paymentTerms: "",
  footerNote: "",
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

const translations = {"ro":{"Tableau de bord":"Panou de control","Employés":"Angajați","Équipes":"Echipe","Sites":"Locații","Planning":"Program","Missions":"Sarcini","Absences et retards":"Absențe și întârzieri","Clients":"Clienți","Devis":"Devize","Factures":"Facturi","Stock et matériel":"Stoc și echipamente","Rapports":"Rapoarte","Profil de l'entreprise":"Profilul firmei","Gestion des entreprises":"Administrarea firmelor","MENU PRINCIPAL":"MENIU PRINCIPAL","Exporter les données":"Exportă datele","Importer une sauvegarde":"Importă backup","ESPACE ENTREPRISE":"SPAȚIU FIRMĂ","Bienvenue !":"Bine ai venit!","Gérez toute votre activité depuis un seul endroit.":"Gestionează întreaga activitate dintr-un singur loc.","Activité de l'entreprise":"Activitatea firmei","Modules de la plateforme":"Modulele platformei","Suivi rapide":"Prezentare rapidă","Modifier le profil":"Modifică profilul","Annuler":"Anulează","Enregistrer le profil":"Salvează profilul","Gérez les informations et suivez leur évolution.":"Gestionează informațiile și urmărește evoluția lor.","Ajouter":"Adaugă","Rechercher...":"Caută...","Modifier":"Modifică","Supprimer":"Șterge","Enregistrer":"Salvează","Aucun élément pour le moment":"Niciun element momentan","Ajoutez votre premier élément pour commencer à utiliser ce module.":"Adaugă primul element pentru a începe să folosești acest modul.","Prénom":"Prenume","Nom":"Nume","Téléphone":"Telefon","Adresse":"Adresă","Date":"Data","Employé":"Angajat","Équipe":"Echipă","Site":"Locație","Responsable":"Responsabil","Statut":"Statut","Notes":"Note","Instructions":"Instrucțiuni","Priorité":"Prioritate","Normale":"Normală","Haute":"Ridicată","Urgente":"Urgentă","À faire":"De făcut","En cours":"În desfășurare","Terminée":"Finalizată","Type":"Tip","Absence":"Absență","Retard":"Întârziere","Motif":"Motiv","À examiner":"De verificat","Accepté":"Acceptat","Refusé":"Refuzat","Clôturé":"Închis","Client":"Client","Prestation":"Serviciu","Quantité":"Cantitate","Unité":"Unitate","Catégorie":"Categorie","Consommable":"Consumabil","Matériel":"Material","Équipement":"Echipament","Actif":"Activ","Inactif":"Inactiv","Nom de l'équipe":"Numele echipei","Membres (noms)":"Membri (nume)","Site principal":"Locație principală","Nom du site":"Numele locației","Responsable sur place":"Responsabil la locație","Accès / consignes":"Acces / instrucțiuni","Horaires":"Program","Tâches et fréquence":"Sarcini și frecvență","Produits et matériel":"Produse și echipamente","Règles de sécurité":"Reguli de siguranță","Heure de début":"Ora de început","Heure de fin":"Ora de sfârșit","Titre de la mission":"Titlul sarcinii","Attribuée à":"Atribuită către","Description / consignes":"Descriere / instrucțiuni","Traitement":"Stadiu","Suivi du responsable":"Urmărirea responsabilului","Nom de l'entreprise / client":"Numele firmei / clientului","Personne de contact":"Persoană de contact","Numéro du devis":"Număr deviz","Montant HT (€)":"Valoare fără TVA (€)","Taux de TVA":"Cotă TVA","Nom de votre entreprise":"Numele firmei","Logo de votre entreprise":"Logo-ul firmei","Photos à joindre au devis (max. 4)":"Fotografii atașate devizului (max. 4)","Adresse de votre entreprise":"Adresa firmei","E-mail de votre entreprise":"E-mailul firmei","Téléphone de votre entreprise":"Telefonul firmei","Adresse du client":"Adresa clientului","Conditions de paiement":"Condiții de plată","Validité du devis":"Valabilitatea devizului","Numéro de facture":"Număr factură","Date de facture":"Data facturii","Date d'échéance":"Data scadenței","Prestation / détail":"Serviciu / detalii","Mode de paiement":"Metodă de plată","Produit / matériel":"Produs / echipament","Pris en charge par":"Suportat de","Seuil d'alerte":"Prag de alertă","Code postal":"Cod poștal","Ville":"Oraș","SIRET non renseigné":"SIRET necompletat","Adresse non renseignée":"Adresa nu este completată","Coordonnées non renseignées":"Datele de contact nu sunt completate","IBAN non renseigné":"IBAN necompletat","Nom de l'entreprise non renseigné":"Numele firmei nu este completat","Sans titre":"Fără titlu","Aucune information complémentaire":"Nicio informație suplimentară","élément(s)":"element(e)","signalement(s) à examiner":"sesizare(i) de verificat","alerte(s) de stock.":"alertă(e) de stoc.","Vue synthétique de l'activité enregistrée dans ALR.":"Vedere de ansamblu a activității înregistrate în ALR.","Employés actifs":"Angajați activi","Créneaux aujourd'hui":"Intervale astăzi","Missions non terminées":"Sarcini neterminate","Signalements à examiner":"Sesizări de verificat","Alertes de stock":"Alerte de stoc","Renseignez ces informations une seule fois. Elles seront reprises automatiquement dans vos prochains devis PDF.":"Completează aceste informații o singură dată. Vor fi preluate automat în devizele PDF viitoare.","Modifier l'élément":"Modifică elementul","Brouillon":"Ciornă","Envoyé":"Trimis","Envoyée":"Trimisă","Payée":"Plătită","En retard":"Întârziat","Virement":"Transfer bancar","Carte bancaire":"Card bancar","Chèque":"Cec","Espèces":"Numerar","Entreprise de nettoyage":"Firma de curățenie","Sélectionner...":"Selectează...","Voir les détails →":"Vezi detaliile →","Numéro de TVA non renseigné":"Numărul TVA nu este completat","Pays (code ISO)":"Țara","Devise (code ISO)":"Moneda","Forme juridique":"Forma juridică","Numéro d'immatriculation":"Număr de înregistrare","Nom de la banque":"Numele băncii","BIC / SWIFT":"BIC / SWIFT","Conditions de paiement par défaut":"Condiții de plată implicite","Mention personnalisée en pied de document":"Mențiune personalizată în subsolul documentului","Couleur principale des documents (hex.)":"Culoarea principală a documentelor (hex.)","France":"Franța","România":"România","United Kingdom":"Regatul Unit","Deutschland":"Germania","España":"Spania","Italia":"Italia","Portugal":"Portugalia","Belgique":"Belgia","Nederland":"Țările de Jos","Luxembourg":"Luxemburg","Schweiz":"Elveția","Österreich":"Austria","Ireland":"Irlanda","Polska":"Polonia","United States":"Statele Unite","Canada":"Canada","Euro (EUR €)":"Euro (EUR €)","Leu roumain (RON)":"Leu românesc (RON)","Livre sterling (GBP £)":"Liră sterlină (GBP £)","Dollar américain (USD $)":"Dolar american (USD $)","Franc suisse (CHF)":"Franc elvețian (CHF)","Dollar canadien (CAD $)":"Dolar canadian (CAD $)","Złoty polonais (PLN)":"Zlot polonez (PLN)"},"en":{"Tableau de bord":"Dashboard","Employés":"Employees","Équipes":"Teams","Sites":"Locations","Planning":"Schedule","Missions":"Tasks","Absences et retards":"Absences & lateness","Clients":"Clients","Devis":"Quotes","Factures":"Invoices","Stock et matériel":"Inventory & equipment","Rapports":"Reports","Profil de l'entreprise":"Company profile","Gestion des entreprises":"Business management","MENU PRINCIPAL":"MAIN MENU","Exporter les données":"Export data","Importer une sauvegarde":"Import backup","ESPACE ENTREPRISE":"BUSINESS SPACE","Bienvenue !":"Welcome!","Gérez toute votre activité depuis un seul endroit.":"Manage your entire business in one place.","Activité de l'entreprise":"Business activity","Modules de la plateforme":"Platform modules","Suivi rapide":"Quick overview","Modifier le profil":"Edit profile","Annuler":"Cancel","Enregistrer le profil":"Save profile","Gérez les informations et suivez leur évolution.":"Manage information and track progress.","Ajouter":"Add","Rechercher...":"Search...","Modifier":"Edit","Supprimer":"Delete","Enregistrer":"Save","Aucun élément pour le moment":"No items yet","Ajoutez votre premier élément pour commencer à utiliser ce module.":"Add your first item to start using this module.","Prénom":"First name","Nom":"Last name","Téléphone":"Phone","Adresse":"Address","Date":"Date","Employé":"Employee","Équipe":"Team","Site":"Location","Responsable":"Manager","Statut":"Status","Notes":"Notes","Instructions":"Instructions","Priorité":"Priority","Normale":"Normal","Haute":"High","Urgente":"Urgent","À faire":"To do","En cours":"In progress","Terminée":"Completed","Type":"Type","Absence":"Absence","Retard":"Lateness","Motif":"Reason","À examiner":"To review","Accepté":"Accepted","Refusé":"Rejected","Clôturé":"Closed","Client":"Client","Prestation":"Service","Quantité":"Quantity","Unité":"Unit","Catégorie":"Category","Consommable":"Consumable","Matériel":"Material","Équipement":"Equipment","Actif":"Active","Inactif":"Inactive","Nom de l'équipe":"Team name","Membres (noms)":"Members (names)","Site principal":"Main location","Nom du site":"Location name","Responsable sur place":"On-site contact","Accès / consignes":"Access / instructions","Horaires":"Hours","Tâches et fréquence":"Tasks and frequency","Produits et matériel":"Products and equipment","Règles de sécurité":"Safety rules","Heure de début":"Start time","Heure de fin":"End time","Titre de la mission":"Task title","Attribuée à":"Assigned to","Description / consignes":"Description / instructions","Traitement":"Review status","Suivi du responsable":"Manager follow-up","Nom de l'entreprise / client":"Company / client name","Personne de contact":"Contact person","Numéro du devis":"Quote number","Montant HT (€)":"Amount excl. VAT (€)","Taux de TVA":"VAT rate","Nom de votre entreprise":"Your company name","Logo de votre entreprise":"Company logo","Photos à joindre au devis (max. 4)":"Photos to attach (max. 4)","Adresse de votre entreprise":"Company address","E-mail de votre entreprise":"Company email","Téléphone de votre entreprise":"Company phone","Adresse du client":"Client address","Conditions de paiement":"Payment terms","Validité du devis":"Quote validity","Numéro de facture":"Invoice number","Date de facture":"Invoice date","Date d'échéance":"Due date","Prestation / détail":"Service / details","Mode de paiement":"Payment method","Produit / matériel":"Product / equipment","Pris en charge par":"Paid by","Seuil d'alerte":"Alert threshold","Code postal":"Postal code","Ville":"City","SIRET non renseigné":"SIRET not provided","Adresse non renseignée":"Address not provided","Coordonnées non renseignées":"Contact details not provided","IBAN non renseigné":"IBAN not provided","Nom de l'entreprise non renseigné":"Company name not provided","Sans titre":"Untitled","Aucune information complémentaire":"No additional information","élément(s)":"item(s)","signalement(s) à examiner":"report(s) to review","alerte(s) de stock.":"stock alert(s).","Vue synthétique de l'activité enregistrée dans ALR.":"Overview of activity recorded in ALR.","Employés actifs":"Active employees","Créneaux aujourd'hui":"Today's shifts","Missions non terminées":"Open tasks","Signalements à examiner":"Reports to review","Alertes de stock":"Stock alerts","Renseignez ces informations une seule fois. Elles seront reprises automatiquement dans vos prochains devis PDF.":"Enter these details once. They will be reused automatically in future PDF quotes.","Modifier l'élément":"Edit item","Brouillon":"Draft","Envoyé":"Sent","Envoyée":"Sent","Payée":"Paid","En retard":"Overdue","Virement":"Bank transfer","Carte bancaire":"Bank card","Chèque":"Cheque","Espèces":"Cash","Entreprise de nettoyage":"Cleaning company","Sélectionner...":"Select...","Voir les détails →":"View details →","Numéro de TVA non renseigné":"VAT number not provided","Pays (code ISO)":"Country","Devise (code ISO)":"Currency","Forme juridique":"Legal form","Numéro d'immatriculation":"Registration number","Nom de la banque":"Bank name","BIC / SWIFT":"BIC / SWIFT","Conditions de paiement par défaut":"Default payment terms","Mention personnalisée en pied de document":"Custom document footer note","Couleur principale des documents (hex.)":"Main document color (hex.)","France":"France","România":"Romania","United Kingdom":"United Kingdom","Deutschland":"Germany","España":"Spain","Italia":"Italy","Portugal":"Portugal","Belgique":"Belgium","Nederland":"Netherlands","Luxembourg":"Luxembourg","Schweiz":"Switzerland","Österreich":"Austria","Ireland":"Ireland","Polska":"Poland","United States":"United States","Canada":"Canada","Euro (EUR €)":"Euro (EUR €)","Leu roumain (RON)":"Romanian leu (RON)","Livre sterling (GBP £)":"Pound sterling (GBP £)","Dollar américain (USD $)":"US dollar (USD $)","Franc suisse (CHF)":"Swiss franc (CHF)","Dollar canadien (CAD $)":"Canadian dollar (CAD $)","Złoty polonais (PLN)":"Polish złoty (PLN)"},"de":{"Tableau de bord":"Dashboard","Employés":"Mitarbeiter","Équipes":"Teams","Sites":"Standorte","Planning":"Dienstplan","Missions":"Aufgaben","Absences et retards":"Abwesenheiten & Verspätungen","Clients":"Kunden","Devis":"Angebote","Factures":"Rechnungen","Stock et matériel":"Lager & Ausstattung","Rapports":"Berichte","Profil de l'entreprise":"Unternehmensprofil","Gestion des entreprises":"Unternehmensverwaltung","MENU PRINCIPAL":"HAUPTMENÜ","Exporter les données":"Daten exportieren","Importer une sauvegarde":"Sicherung importieren","ESPACE ENTREPRISE":"UNTERNEHMENSBEREICH","Bienvenue !":"Willkommen!","Gérez toute votre activité depuis un seul endroit.":"Verwalten Sie Ihr Unternehmen an einem Ort.","Activité de l'entreprise":"Unternehmensaktivität","Modules de la plateforme":"Plattformmodule","Suivi rapide":"Schnellübersicht","Modifier le profil":"Profil bearbeiten","Annuler":"Abbrechen","Enregistrer le profil":"Profil speichern","Gérez les informations et suivez leur évolution.":"Informationen verwalten und Fortschritt verfolgen.","Ajouter":"Hinzufügen","Rechercher...":"Suchen...","Modifier":"Bearbeiten","Supprimer":"Löschen","Enregistrer":"Speichern","Aucun élément pour le moment":"Noch keine Einträge","Ajoutez votre premier élément pour commencer à utiliser ce module.":"Fügen Sie den ersten Eintrag hinzu, um dieses Modul zu nutzen.","Prénom":"Vorname","Nom":"Nachname","Téléphone":"Telefon","Adresse":"Adresse","Date":"Datum","Employé":"Mitarbeiter","Équipe":"Team","Site":"Standort","Responsable":"Verantwortlicher","Statut":"Status","Notes":"Notizen","Instructions":"Anweisungen","Priorité":"Priorität","Normale":"Normal","Haute":"Hoch","Urgente":"Dringend","À faire":"Zu erledigen","En cours":"In Bearbeitung","Terminée":"Abgeschlossen","Type":"Typ","Absence":"Abwesenheit","Retard":"Verspätung","Motif":"Grund","À examiner":"Zu prüfen","Accepté":"Akzeptiert","Refusé":"Abgelehnt","Clôturé":"Geschlossen","Client":"Kunde","Prestation":"Leistung","Quantité":"Menge","Unité":"Einheit","Catégorie":"Kategorie","Consommable":"Verbrauchsmaterial","Matériel":"Material","Équipement":"Ausrüstung","Actif":"Aktiv","Inactif":"Inaktiv","Nom de l'équipe":"Teamname","Membres (noms)":"Mitglieder (Namen)","Site principal":"Hauptstandort","Nom du site":"Standortname","Responsable sur place":"Ansprechpartner vor Ort","Accès / consignes":"Zugang / Anweisungen","Horaires":"Zeiten","Tâches et fréquence":"Aufgaben und Häufigkeit","Produits et matériel":"Produkte und Ausrüstung","Règles de sécurité":"Sicherheitsregeln","Heure de début":"Startzeit","Heure de fin":"Endzeit","Titre de la mission":"Aufgabentitel","Attribuée à":"Zugewiesen an","Description / consignes":"Beschreibung / Anweisungen","Traitement":"Bearbeitungsstatus","Suivi du responsable":"Nachverfolgung durch Leitung","Nom de l'entreprise / client":"Firmen- / Kundenname","Personne de contact":"Kontaktperson","Numéro du devis":"Angebotsnummer","Montant HT (€)":"Nettobetrag (€)","Taux de TVA":"MwSt.-Satz","Nom de votre entreprise":"Ihr Firmenname","Logo de votre entreprise":"Firmenlogo","Photos à joindre au devis (max. 4)":"Angebotsfotos (max. 4)","Adresse de votre entreprise":"Firmenadresse","E-mail de votre entreprise":"Firmen-E-Mail","Téléphone de votre entreprise":"Firmentelefon","Adresse du client":"Kundenadresse","Conditions de paiement":"Zahlungsbedingungen","Validité du devis":"Angebotsgültigkeit","Numéro de facture":"Rechnungsnummer","Date de facture":"Rechnungsdatum","Date d'échéance":"Fälligkeitsdatum","Prestation / détail":"Leistung / Details","Mode de paiement":"Zahlungsart","Produit / matériel":"Produkt / Ausrüstung","Pris en charge par":"Kostenübernahme durch","Seuil d'alerte":"Warnschwelle","Code postal":"Postleitzahl","Ville":"Stadt","SIRET non renseigné":"SIRET nicht angegeben","Adresse non renseignée":"Adresse nicht angegeben","Coordonnées non renseignées":"Kontaktdaten nicht angegeben","IBAN non renseigné":"IBAN nicht angegeben","Nom de l'entreprise non renseigné":"Unternehmensname nicht angegeben","Sans titre":"Ohne Titel","Aucune information complémentaire":"Keine zusätzlichen Informationen","élément(s)":"Eintrag/Einträge","signalement(s) à examiner":"zu prüfende Meldung(en)","alerte(s) de stock.":"Lagerwarnung(en).","Vue synthétique de l'activité enregistrée dans ALR.":"Übersicht der in ALR erfassten Aktivitäten.","Employés actifs":"Aktive Mitarbeiter","Créneaux aujourd'hui":"Heutige Schichten","Missions non terminées":"Offene Aufgaben","Signalements à examiner":"Zu prüfende Meldungen","Alertes de stock":"Lagerwarnungen","Renseignez ces informations une seule fois. Elles seront reprises automatiquement dans vos prochains devis PDF.":"Geben Sie diese Angaben einmal ein. Sie werden automatisch in zukünftigen PDF-Angeboten übernommen.","Modifier l'élément":"Eintrag bearbeiten","Brouillon":"Entwurf","Envoyé":"Gesendet","Envoyée":"Gesendet","Payée":"Bezahlt","En retard":"Überfällig","Virement":"Überweisung","Carte bancaire":"Bankkarte","Chèque":"Scheck","Espèces":"Bargeld","Entreprise de nettoyage":"Reinigungsunternehmen","Sélectionner...":"Auswählen...","Voir les détails →":"Details anzeigen →","Numéro de TVA non renseigné":"Umsatzsteuer-Identifikationsnummer nicht angegeben","Pays (code ISO)":"Land","Devise (code ISO)":"Währung","Forme juridique":"Rechtsform","Numéro d'immatriculation":"Registrierungsnummer","Nom de la banque":"Bankname","BIC / SWIFT":"BIC / SWIFT","Conditions de paiement par défaut":"Standardzahlungsbedingungen","Mention personnalisée en pied de document":"Individueller Dokumentfußtext","Couleur principale des documents (hex.)":"Hauptfarbe der Dokumente (Hex.)","France":"Frankreich","România":"Rumänien","United Kingdom":"Vereinigtes Königreich","Deutschland":"Deutschland","España":"Spanien","Italia":"Italien","Portugal":"Portugal","Belgique":"Belgien","Nederland":"Niederlande","Luxembourg":"Luxemburg","Schweiz":"Schweiz","Österreich":"Österreich","Ireland":"Irland","Polska":"Polen","United States":"Vereinigte Staaten","Canada":"Kanada","Euro (EUR €)":"Euro (EUR €)","Leu roumain (RON)":"Rumänischer Leu (RON)","Livre sterling (GBP £)":"Pfund Sterling (GBP £)","Dollar américain (USD $)":"US-Dollar (USD $)","Franc suisse (CHF)":"Schweizer Franken (CHF)","Dollar canadien (CAD $)":"Kanadischer Dollar (CAD $)","Złoty polonais (PLN)":"Polnischer Złoty (PLN)"},"es":{"Tableau de bord":"Panel","Employés":"Empleados","Équipes":"Equipos","Sites":"Ubicaciones","Planning":"Horario","Missions":"Tareas","Absences et retards":"Ausencias y retrasos","Clients":"Clientes","Devis":"Presupuestos","Factures":"Facturas","Stock et matériel":"Inventario y equipo","Rapports":"Informes","Profil de l'entreprise":"Perfil de la empresa","Gestion des entreprises":"Gestión empresarial","MENU PRINCIPAL":"MENÚ PRINCIPAL","Exporter les données":"Exportar datos","Importer une sauvegarde":"Importar copia","ESPACE ENTREPRISE":"ÁREA DE EMPRESA","Bienvenue !":"¡Bienvenido!","Gérez toute votre activité depuis un seul endroit.":"Gestiona toda tu actividad desde un solo lugar.","Activité de l'entreprise":"Actividad de la empresa","Modules de la plateforme":"Módulos de la plataforma","Suivi rapide":"Resumen rápido","Modifier le profil":"Editar perfil","Annuler":"Cancelar","Enregistrer le profil":"Guardar perfil","Gérez les informations et suivez leur évolution.":"Gestiona la información y sigue su evolución.","Ajouter":"Añadir","Rechercher...":"Buscar...","Modifier":"Editar","Supprimer":"Eliminar","Enregistrer":"Guardar","Aucun élément pour le moment":"Todavía no hay elementos","Ajoutez votre premier élément pour commencer à utiliser ce module.":"Añade el primer elemento para empezar a usar este módulo.","Prénom":"Nombre","Nom":"Apellidos","Téléphone":"Teléfono","Adresse":"Dirección","Date":"Fecha","Employé":"Empleado","Équipe":"Equipo","Site":"Ubicación","Responsable":"Responsable","Statut":"Estado","Notes":"Notas","Instructions":"Instrucciones","Priorité":"Prioridad","Normale":"Normal","Haute":"Alta","Urgente":"Urgente","À faire":"Pendiente","En cours":"En curso","Terminée":"Terminada","Type":"Tipo","Absence":"Ausencia","Retard":"Retraso","Motif":"Motivo","À examiner":"Por revisar","Accepté":"Aceptado","Refusé":"Rechazado","Clôturé":"Cerrado","Client":"Cliente","Prestation":"Servicio","Quantité":"Cantidad","Unité":"Unidad","Catégorie":"Categoría","Consommable":"Consumible","Matériel":"Material","Équipement":"Equipo","Actif":"Activo","Inactif":"Inactivo","Nom de l'équipe":"Nombre del equipo","Membres (noms)":"Miembros (nombres)","Site principal":"Ubicación principal","Nom du site":"Nombre de la ubicación","Responsable sur place":"Responsable en el lugar","Accès / consignes":"Acceso / instrucciones","Horaires":"Horario","Tâches et fréquence":"Tareas y frecuencia","Produits et matériel":"Productos y equipo","Règles de sécurité":"Normas de seguridad","Heure de début":"Hora de inicio","Heure de fin":"Hora de fin","Titre de la mission":"Título de la tarea","Attribuée à":"Asignada a","Description / consignes":"Descripción / instrucciones","Traitement":"Estado de revisión","Suivi du responsable":"Seguimiento del responsable","Nom de l'entreprise / client":"Nombre de empresa / cliente","Personne de contact":"Persona de contacto","Numéro du devis":"Número de presupuesto","Montant HT (€)":"Importe sin IVA (€)","Taux de TVA":"Tipo de IVA","Nom de votre entreprise":"Nombre de su empresa","Logo de votre entreprise":"Logotipo de la empresa","Photos à joindre au devis (max. 4)":"Fotos adjuntas al presupuesto (máx. 4)","Adresse de votre entreprise":"Dirección de la empresa","E-mail de votre entreprise":"Correo de la empresa","Téléphone de votre entreprise":"Teléfono de la empresa","Adresse du client":"Dirección del cliente","Conditions de paiement":"Condiciones de pago","Validité du devis":"Validez del presupuesto","Numéro de facture":"Número de factura","Date de facture":"Fecha de factura","Date d'échéance":"Fecha de vencimiento","Prestation / détail":"Servicio / detalle","Mode de paiement":"Método de pago","Produit / matériel":"Producto / equipo","Pris en charge par":"A cargo de","Seuil d'alerte":"Umbral de alerta","Code postal":"Código postal","Ville":"Ciudad","SIRET non renseigné":"SIRET no indicado","Adresse non renseignée":"Dirección no indicada","Coordonnées non renseignées":"Datos de contacto no indicados","IBAN non renseigné":"IBAN no indicado","Nom de l'entreprise non renseigné":"Nombre de empresa no indicado","Sans titre":"Sin título","Aucune information complémentaire":"Sin información adicional","élément(s)":"elemento(s)","signalement(s) à examiner":"aviso(s) por revisar","alerte(s) de stock.":"alerta(s) de inventario.","Vue synthétique de l'activité enregistrée dans ALR.":"Resumen de la actividad registrada en ALR.","Employés actifs":"Empleados activos","Créneaux aujourd'hui":"Turnos de hoy","Missions non terminées":"Tareas pendientes","Signalements à examiner":"Avisos por revisar","Alertes de stock":"Alertas de inventario","Renseignez ces informations une seule fois. Elles seront reprises automatiquement dans vos prochains devis PDF.":"Introduce estos datos una sola vez. Se reutilizarán automáticamente en futuros presupuestos PDF.","Modifier l'élément":"Editar elemento","Brouillon":"Borrador","Envoyé":"Enviado","Envoyée":"Enviada","Payée":"Pagada","En retard":"Atrasado","Virement":"Transferencia","Carte bancaire":"Tarjeta bancaria","Chèque":"Cheque","Espèces":"Efectivo","Entreprise de nettoyage":"Empresa de limpieza","Sélectionner...":"Seleccionar...","Voir les détails →":"Ver detalles →","Numéro de TVA non renseigné":"Número de IVA no indicado","Pays (code ISO)":"País","Devise (code ISO)":"Moneda","Forme juridique":"Forma jurídica","Numéro d'immatriculation":"Número de registro","Nom de la banque":"Nombre del banco","BIC / SWIFT":"BIC / SWIFT","Conditions de paiement par défaut":"Condiciones de pago predeterminadas","Mention personnalisée en pied de document":"Nota personalizada al pie del documento","Couleur principale des documents (hex.)":"Color principal de los documentos (hex.)","France":"Francia","România":"Rumanía","United Kingdom":"Reino Unido","Deutschland":"Alemania","España":"España","Italia":"Italia","Portugal":"Portugal","Belgique":"Bélgica","Nederland":"Países Bajos","Luxembourg":"Luxemburgo","Schweiz":"Suiza","Österreich":"Austria","Ireland":"Irlanda","Polska":"Polonia","United States":"Estados Unidos","Canada":"Canadá","Euro (EUR €)":"Euro (EUR €)","Leu roumain (RON)":"Leu rumano (RON)","Livre sterling (GBP £)":"Libra esterlina (GBP £)","Dollar américain (USD $)":"Dólar estadounidense (USD $)","Franc suisse (CHF)":"Franco suizo (CHF)","Dollar canadien (CAD $)":"Dólar canadiense (CAD $)","Złoty polonais (PLN)":"Złoty polaco (PLN)"},"it":{"Tableau de bord":"Dashboard","Employés":"Dipendenti","Équipes":"Squadre","Sites":"Sedi","Planning":"Turni","Missions":"Attività","Absences et retards":"Assenze e ritardi","Clients":"Clienti","Devis":"Preventivi","Factures":"Fatture","Stock et matériel":"Scorte e attrezzature","Rapports":"Report","Profil de l'entreprise":"Profilo aziendale","Gestion des entreprises":"Gestione aziendale","MENU PRINCIPAL":"MENU PRINCIPALE","Exporter les données":"Esporta dati","Importer une sauvegarde":"Importa backup","ESPACE ENTREPRISE":"AREA AZIENDALE","Bienvenue !":"Benvenuto!","Gérez toute votre activité depuis un seul endroit.":"Gestisci tutta la tua attività in un unico posto.","Activité de l'entreprise":"Attività aziendale","Modules de la plateforme":"Moduli della piattaforma","Suivi rapide":"Riepilogo rapido","Modifier le profil":"Modifica profilo","Annuler":"Annulla","Enregistrer le profil":"Salva profilo","Gérez les informations et suivez leur évolution.":"Gestisci le informazioni e monitora i progressi.","Ajouter":"Aggiungi","Rechercher...":"Cerca...","Modifier":"Modifica","Supprimer":"Elimina","Enregistrer":"Salva","Aucun élément pour le moment":"Nessun elemento al momento","Ajoutez votre premier élément pour commencer à utiliser ce module.":"Aggiungi il primo elemento per iniziare a usare questo modulo.","Prénom":"Nome","Nom":"Cognome","Téléphone":"Telefono","Adresse":"Indirizzo","Date":"Data","Employé":"Dipendente","Équipe":"Squadra","Site":"Sede","Responsable":"Responsabile","Statut":"Stato","Notes":"Note","Instructions":"Istruzioni","Priorité":"Priorità","Normale":"Normale","Haute":"Alta","Urgente":"Urgente","À faire":"Da fare","En cours":"In corso","Terminée":"Completata","Type":"Tipo","Absence":"Assenza","Retard":"Ritardo","Motif":"Motivo","À examiner":"Da esaminare","Accepté":"Accettato","Refusé":"Rifiutato","Clôturé":"Chiuso","Client":"Cliente","Prestation":"Servizio","Quantité":"Quantità","Unité":"Unità","Catégorie":"Categoria","Consommable":"Consumabile","Matériel":"Materiale","Équipement":"Attrezzatura","Actif":"Attivo","Inactif":"Inattivo","Nom de l'équipe":"Nome squadra","Membres (noms)":"Membri (nomi)","Site principal":"Sede principale","Nom du site":"Nome sede","Responsable sur place":"Referente sul posto","Accès / consignes":"Accesso / istruzioni","Horaires":"Orari","Tâches et fréquence":"Attività e frequenza","Produits et matériel":"Prodotti e attrezzature","Règles de sécurité":"Regole di sicurezza","Heure de début":"Ora di inizio","Heure de fin":"Ora di fine","Titre de la mission":"Titolo attività","Attribuée à":"Assegnata a","Description / consignes":"Descrizione / istruzioni","Traitement":"Stato revisione","Suivi du responsable":"Follow-up responsabile","Nom de l'entreprise / client":"Nome azienda / cliente","Personne de contact":"Persona di contatto","Numéro du devis":"Numero preventivo","Montant HT (€)":"Importo netto (€)","Taux de TVA":"Aliquota IVA","Nom de votre entreprise":"Nome azienda","Logo de votre entreprise":"Logo aziendale","Photos à joindre au devis (max. 4)":"Foto da allegare (max. 4)","Adresse de votre entreprise":"Indirizzo aziendale","E-mail de votre entreprise":"E-mail aziendale","Téléphone de votre entreprise":"Telefono aziendale","Adresse du client":"Indirizzo cliente","Conditions de paiement":"Condizioni di pagamento","Validité du devis":"Validità preventivo","Numéro de facture":"Numero fattura","Date de facture":"Data fattura","Date d'échéance":"Data scadenza","Prestation / détail":"Servizio / dettagli","Mode de paiement":"Metodo di pagamento","Produit / matériel":"Prodotto / attrezzatura","Pris en charge par":"A carico di","Seuil d'alerte":"Soglia di allerta","Code postal":"CAP","Ville":"Città","SIRET non renseigné":"SIRET non indicato","Adresse non renseignée":"Indirizzo non indicato","Coordonnées non renseignées":"Contatti non indicati","IBAN non renseigné":"IBAN non indicato","Nom de l'entreprise non renseigné":"Nome azienda non indicato","Sans titre":"Senza titolo","Aucune information complémentaire":"Nessuna informazione aggiuntiva","élément(s)":"elemento/i","signalement(s) à examiner":"segnalazione/i da esaminare","alerte(s) de stock.":"avviso/i scorte.","Vue synthétique de l'activité enregistrée dans ALR.":"Panoramica dell'attività registrata in ALR.","Employés actifs":"Dipendenti attivi","Créneaux aujourd'hui":"Turni di oggi","Missions non terminées":"Attività non completate","Signalements à examiner":"Segnalazioni da esaminare","Alertes de stock":"Avvisi scorte","Renseignez ces informations une seule fois. Elles seront reprises automatiquement dans vos prochains devis PDF.":"Inserisci questi dati una sola volta. Saranno ripresi automaticamente nei futuri preventivi PDF.","Modifier l'élément":"Modifica elemento","Brouillon":"Bozza","Envoyé":"Inviato","Envoyée":"Inviata","Payée":"Pagata","En retard":"In ritardo","Virement":"Bonifico","Carte bancaire":"Carta bancaria","Chèque":"Assegno","Espèces":"Contanti","Entreprise de nettoyage":"Impresa di pulizie","Sélectionner...":"Seleziona...","Voir les détails →":"Visualizza dettagli →","Numéro de TVA non renseigné":"Partita IVA non indicata","Pays (code ISO)":"Paese","Devise (code ISO)":"Valuta","Forme juridique":"Forma giuridica","Numéro d'immatriculation":"Numero di registrazione","Nom de la banque":"Nome della banca","BIC / SWIFT":"BIC / SWIFT","Conditions de paiement par défaut":"Condizioni di pagamento predefinite","Mention personnalisée en pied de document":"Nota personalizzata a piè di pagina","Couleur principale des documents (hex.)":"Colore principale dei documenti (hex.)","France":"Francia","România":"Romania","United Kingdom":"Regno Unito","Deutschland":"Germania","España":"Spagna","Italia":"Italia","Portugal":"Portogallo","Belgique":"Belgio","Nederland":"Paesi Bassi","Luxembourg":"Lussemburgo","Schweiz":"Svizzera","Österreich":"Austria","Ireland":"Irlanda","Polska":"Polonia","United States":"Stati Uniti","Canada":"Canada","Euro (EUR €)":"Euro (EUR €)","Leu roumain (RON)":"Leu rumeno (RON)","Livre sterling (GBP £)":"Sterlina britannica (GBP £)","Dollar américain (USD $)":"Dollaro statunitense (USD $)","Franc suisse (CHF)":"Franco svizzero (CHF)","Dollar canadien (CAD $)":"Dollaro canadese (CAD $)","Złoty polonais (PLN)":"Złoty polacco (PLN)"},"pt":{"Tableau de bord":"Painel","Employés":"Funcionários","Équipes":"Equipas","Sites":"Locais","Planning":"Horário","Missions":"Tarefas","Absences et retards":"Ausências e atrasos","Clients":"Clientes","Devis":"Orçamentos","Factures":"Faturas","Stock et matériel":"Stock e equipamento","Rapports":"Relatórios","Profil de l'entreprise":"Perfil da empresa","Gestion des entreprises":"Gestão empresarial","MENU PRINCIPAL":"MENU PRINCIPAL","Exporter les données":"Exportar dados","Importer une sauvegarde":"Importar cópia","ESPACE ENTREPRISE":"ÁREA DA EMPRESA","Bienvenue !":"Bem-vindo!","Gérez toute votre activité depuis un seul endroit.":"Gira toda a sua atividade num só lugar.","Activité de l'entreprise":"Atividade da empresa","Modules de la plateforme":"Módulos da plataforma","Suivi rapide":"Resumo rápido","Modifier le profil":"Editar perfil","Annuler":"Cancelar","Enregistrer le profil":"Guardar perfil","Gérez les informations et suivez leur évolution.":"Gira as informações e acompanhe a sua evolução.","Ajouter":"Adicionar","Rechercher...":"Pesquisar...","Modifier":"Editar","Supprimer":"Eliminar","Enregistrer":"Guardar","Aucun élément pour le moment":"Ainda não existem elementos","Ajoutez votre premier élément pour commencer à utiliser ce module.":"Adicione o primeiro elemento para começar a utilizar este módulo.","Prénom":"Nome próprio","Nom":"Apelido","Téléphone":"Telefone","Adresse":"Morada","Date":"Data","Employé":"Funcionário","Équipe":"Equipa","Site":"Local","Responsable":"Responsável","Statut":"Estado","Notes":"Notas","Instructions":"Instruções","Priorité":"Prioridade","Normale":"Normal","Haute":"Alta","Urgente":"Urgente","À faire":"Por fazer","En cours":"Em curso","Terminée":"Concluída","Type":"Tipo","Absence":"Ausência","Retard":"Atraso","Motif":"Motivo","À examiner":"Por analisar","Accepté":"Aceite","Refusé":"Recusado","Clôturé":"Fechado","Client":"Cliente","Prestation":"Serviço","Quantité":"Quantidade","Unité":"Unidade","Catégorie":"Categoria","Consommable":"Consumível","Matériel":"Material","Équipement":"Equipamento","Actif":"Ativo","Inactif":"Inativo","Nom de l'équipe":"Nome da equipa","Membres (noms)":"Membros (nomes)","Site principal":"Local principal","Nom du site":"Nome do local","Responsable sur place":"Responsável no local","Accès / consignes":"Acesso / instruções","Horaires":"Horário","Tâches et fréquence":"Tarefas e frequência","Produits et matériel":"Produtos e equipamento","Règles de sécurité":"Regras de segurança","Heure de début":"Hora de início","Heure de fin":"Hora de fim","Titre de la mission":"Título da tarefa","Attribuée à":"Atribuída a","Description / consignes":"Descrição / instruções","Traitement":"Estado de análise","Suivi du responsable":"Acompanhamento do responsável","Nom de l'entreprise / client":"Nome da empresa / cliente","Personne de contact":"Pessoa de contacto","Numéro du devis":"Número do orçamento","Montant HT (€)":"Valor sem IVA (€)","Taux de TVA":"Taxa de IVA","Nom de votre entreprise":"Nome da empresa","Logo de votre entreprise":"Logótipo da empresa","Photos à joindre au devis (max. 4)":"Fotos a anexar (máx. 4)","Adresse de votre entreprise":"Morada da empresa","E-mail de votre entreprise":"E-mail da empresa","Téléphone de votre entreprise":"Telefone da empresa","Adresse du client":"Morada do cliente","Conditions de paiement":"Condições de pagamento","Validité du devis":"Validade do orçamento","Numéro de facture":"Número da fatura","Date de facture":"Data da fatura","Date d'échéance":"Data de vencimento","Prestation / détail":"Serviço / detalhe","Mode de paiement":"Método de pagamento","Produit / matériel":"Produto / equipamento","Pris en charge par":"A cargo de","Seuil d'alerte":"Limite de alerta","Code postal":"Código postal","Ville":"Cidade","SIRET non renseigné":"SIRET não indicado","Adresse non renseignée":"Morada não indicada","Coordonnées non renseignées":"Contactos não indicados","IBAN non renseigné":"IBAN não indicado","Nom de l'entreprise non renseigné":"Nome da empresa não indicado","Sans titre":"Sem título","Aucune information complémentaire":"Sem informação adicional","élément(s)":"elemento(s)","signalement(s) à examiner":"ocorrência(s) por analisar","alerte(s) de stock.":"alerta(s) de stock.","Vue synthétique de l'activité enregistrée dans ALR.":"Visão geral da atividade registada no ALR.","Employés actifs":"Funcionários ativos","Créneaux aujourd'hui":"Turnos de hoje","Missions non terminées":"Tarefas por concluir","Signalements à examiner":"Ocorrências a analisar","Alertes de stock":"Alertas de stock","Renseignez ces informations une seule fois. Elles seront reprises automatiquement dans vos prochains devis PDF.":"Introduza estes dados uma vez. Serão reutilizados automaticamente nos próximos orçamentos PDF.","Modifier l'élément":"Editar elemento","Brouillon":"Rascunho","Envoyé":"Enviado","Envoyée":"Enviada","Payée":"Paga","En retard":"Atrasado","Virement":"Transferência","Carte bancaire":"Cartão bancário","Chèque":"Cheque","Espèces":"Dinheiro","Entreprise de nettoyage":"Empresa de limpeza","Sélectionner...":"Selecionar...","Voir les détails →":"Ver detalhes →","Numéro de TVA non renseigné":"Número de IVA não indicado","Pays (code ISO)":"País","Devise (code ISO)":"Moeda","Forme juridique":"Forma jurídica","Numéro d'immatriculation":"Número de registo","Nom de la banque":"Nome do banco","BIC / SWIFT":"BIC / SWIFT","Conditions de paiement par défaut":"Condições de pagamento predefinidas","Mention personnalisée en pied de document":"Nota personalizada no rodapé do documento","Couleur principale des documents (hex.)":"Cor principal dos documentos (hex.)","France":"França","România":"Roménia","United Kingdom":"Reino Unido","Deutschland":"Alemanha","España":"Espanha","Italia":"Itália","Portugal":"Portugal","Belgique":"Bélgica","Nederland":"Países Baixos","Luxembourg":"Luxemburgo","Schweiz":"Suíça","Österreich":"Áustria","Ireland":"Irlanda","Polska":"Polónia","United States":"Estados Unidos","Canada":"Canadá","Euro (EUR €)":"Euro (EUR €)","Leu roumain (RON)":"Leu romeno (RON)","Livre sterling (GBP £)":"Libra esterlina (GBP £)","Dollar américain (USD $)":"Dólar americano (USD $)","Franc suisse (CHF)":"Franco suíço (CHF)","Dollar canadien (CAD $)":"Dólar canadiano (CAD $)","Złoty polonais (PLN)":"Złoty polaco (PLN)"}};


// Texte des documents commerciaux : chaque libellé PDF est traduit indépendamment
// de la langue de l'interface. Les données saisies par l'entreprise restent inchangées.
Object.assign(translations, {
  ro: { ...(translations.ro || {}), "Pays (code ISO)":"Țară (cod ISO)", "Devise (code ISO)":"Monedă (cod ISO)", "Forme juridique":"Formă juridică", "Numéro d'immatriculation":"Număr de înregistrare", "Nom de la banque":"Numele băncii", "BIC / SWIFT":"BIC / SWIFT", "Conditions de paiement par défaut":"Condiții de plată implicite", "Mention personnalisée en pied de document":"Mențiune personalizată în subsolul documentului", "Couleur principale des documents (hex.)":"Culoarea principală a documentelor (hex.)" },
  en: { ...(translations.en || {}), "Pays (code ISO)":"Country (ISO code)", "Devise (code ISO)":"Currency (ISO code)", "Forme juridique":"Legal form", "Numéro d'immatriculation":"Registration number", "Nom de la banque":"Bank name", "BIC / SWIFT":"BIC / SWIFT", "Conditions de paiement par défaut":"Default payment terms", "Mention personnalisée en pied de document":"Custom document footer note", "Couleur principale des documents (hex.)":"Document accent colour (hex.)" },
  de: { ...(translations.de || {}), "Pays (code ISO)":"Land (ISO-Code)", "Devise (code ISO)":"Währung (ISO-Code)", "Forme juridique":"Rechtsform", "Numéro d'immatriculation":"Registrierungsnummer", "Nom de la banque":"Bankname", "BIC / SWIFT":"BIC / SWIFT", "Conditions de paiement par défaut":"Standard-Zahlungsbedingungen", "Mention personnalisée en pied de document":"Benutzerdefinierter Dokumentfuß", "Couleur principale des documents (hex.)":"Dokument-Hauptfarbe (Hex.)" },
  es: { ...(translations.es || {}), "Pays (code ISO)":"País (código ISO)", "Devise (code ISO)":"Moneda (código ISO)", "Forme juridique":"Forma jurídica", "Numéro d'immatriculation":"Número de registro", "Nom de la banque":"Nombre del banco", "BIC / SWIFT":"BIC / SWIFT", "Conditions de paiement par défaut":"Condiciones de pago predeterminadas", "Mention personnalisée en pied de document":"Nota personalizada al pie del documento", "Couleur principale des documents (hex.)":"Color principal de los documentos (hex.)" },
  it: { ...(translations.it || {}), "Pays (code ISO)":"Paese (codice ISO)", "Devise (code ISO)":"Valuta (codice ISO)", "Forme juridique":"Forma giuridica", "Numéro d'immatriculation":"Numero di registrazione", "Nom de la banque":"Nome della banca", "BIC / SWIFT":"BIC / SWIFT", "Conditions de paiement par défaut":"Condizioni di pagamento predefinite", "Mention personnalisée en pied de document":"Nota personalizzata a piè di pagina", "Couleur principale des documents (hex.)":"Colore principale dei documenti (hex.)" },
  pt: { ...(translations.pt || {}), "Pays (code ISO)":"País (código ISO)", "Devise (code ISO)":"Moeda (código ISO)", "Forme juridique":"Forma jurídica", "Numéro d'immatriculation":"Número de registo", "Nom de la banque":"Nome do banco", "BIC / SWIFT":"BIC / SWIFT", "Conditions de paiement par défaut":"Condições de pagamento predefinidas", "Mention personnalisée en pied de document":"Nota personalizada no rodapé do documento", "Couleur principale des documents (hex.)":"Cor principal dos documentos (hex.)" },
});

const documentTranslations = {
  fr: { days:"jours", quote:"DEVIS", invoice:"FACTURE", date:"Date", status:"Statut", client:"Client", serviceDetail:"Détail de la prestation", proposedBy:"Prestation proposée par", service:"Prestation", quantity:"Quantité", unitPrice:"Prix unitaire HT", amountEx:"Montant HT", totalEx:"Total HT", vat:"TVA", totalInc:"Total TTC", paymentTerms:"Conditions de paiement", paymentToAgree:"Modalités de paiement à convenir.", additional:"Informations complémentaires", validFor:"Devis valable", fromIssue:"à compter de sa date d'émission.", workTerms:"Les prestations seront réalisées selon les modalités convenues avec le client.", approval:"Bon pour accord", clientSignature:"Date et signature du client :", companySignature:"Signature et cachet de l'entreprise", generated:"Document généré avec ALR", photos:"Photos de la prestation", billedTo:"Facturé à", designation:"Désignation", total:"Total HT", due:"Échéance", payment:"Règlement", paymentMethod:"Mode de paiement", paymentDetails:"Coordonnées de paiement à communiquer.", dueDate:"Date d'échéance", toSpecify:"À préciser", company:"Votre entreprise", popup:"Autorisez les fenêtres pop-up pour télécharger le PDF.", companyLogo:"Logo de l'entreprise" },
  ro: { days:"zile", quote:"DEVIZ", invoice:"FACTURĂ", date:"Data", status:"Statut", client:"Client", serviceDetail:"Detaliile serviciului", proposedBy:"Serviciu oferit de", service:"Serviciu", quantity:"Cantitate", unitPrice:"Preț unitar fără TVA", amountEx:"Valoare fără TVA", totalEx:"Total fără TVA", vat:"TVA", totalInc:"Total cu TVA", paymentTerms:"Condiții de plată", paymentToAgree:"Condițiile de plată urmează să fie convenite.", additional:"Informații suplimentare", validFor:"Deviz valabil", fromIssue:"de la data emiterii.", workTerms:"Serviciile vor fi efectuate conform condițiilor convenite cu clientul.", approval:"Acceptat pentru executare", clientSignature:"Data și semnătura clientului:", companySignature:"Semnătura și ștampila firmei", generated:"Document generat cu ALR", photos:"Fotografii ale serviciului", billedTo:"Facturat către", designation:"Descriere", total:"Total fără TVA", due:"Scadență", payment:"Plată", paymentMethod:"Metodă de plată", paymentDetails:"Detaliile de plată vor fi comunicate.", dueDate:"Data scadenței", toSpecify:"De precizat", company:"Firma dumneavoastră", popup:"Permiteți ferestrele pop-up pentru a genera PDF-ul.", companyLogo:"Logo-ul firmei" },
  en: { days:"days", quote:"QUOTATION", invoice:"INVOICE", date:"Date", status:"Status", client:"Client", serviceDetail:"Service details", proposedBy:"Service provided by", service:"Service", quantity:"Quantity", unitPrice:"Unit price excl. VAT", amountEx:"Amount excl. VAT", totalEx:"Total excl. VAT", vat:"VAT", totalInc:"Total incl. VAT", paymentTerms:"Payment terms", paymentToAgree:"Payment terms to be agreed.", additional:"Additional information", validFor:"Quotation valid for", fromIssue:"from the date of issue.", workTerms:"Services will be performed under the terms agreed with the client.", approval:"Approved", clientSignature:"Date and client signature:", companySignature:"Company signature and stamp", generated:"Document generated with ALR", photos:"Service photos", billedTo:"Billed to", designation:"Description", total:"Total excl. VAT", due:"Due date", payment:"Payment", paymentMethod:"Payment method", paymentDetails:"Payment details to be provided.", dueDate:"Due date", toSpecify:"To be specified", company:"Your company", popup:"Allow pop-up windows to generate the PDF.", companyLogo:"Company logo" },
  de: { days:"Tage", quote:"ANGEBOT", invoice:"RECHNUNG", date:"Datum", status:"Status", client:"Kunde", serviceDetail:"Leistungsdetails", proposedBy:"Leistung erbracht von", service:"Leistung", quantity:"Menge", unitPrice:"Einzelpreis ohne MwSt.", amountEx:"Betrag ohne MwSt.", totalEx:"Gesamt ohne MwSt.", vat:"MwSt.", totalInc:"Gesamt inkl. MwSt.", paymentTerms:"Zahlungsbedingungen", paymentToAgree:"Zahlungsbedingungen werden vereinbart.", additional:"Zusätzliche Informationen", validFor:"Angebot gültig für", fromIssue:"ab Ausstellungsdatum.", workTerms:"Die Leistungen werden gemäß den mit dem Kunden vereinbarten Bedingungen erbracht.", approval:"Einverstanden", clientSignature:"Datum und Unterschrift des Kunden:", companySignature:"Unterschrift und Stempel des Unternehmens", generated:"Dokument erstellt mit ALR", photos:"Fotos der Leistung", billedTo:"Rechnungsempfänger", designation:"Bezeichnung", total:"Gesamt ohne MwSt.", due:"Fällig am", payment:"Zahlung", paymentMethod:"Zahlungsart", paymentDetails:"Zahlungsdaten werden mitgeteilt.", dueDate:"Fälligkeitsdatum", toSpecify:"Noch festzulegen", company:"Ihr Unternehmen", popup:"Bitte Pop-up-Fenster erlauben, um das PDF zu erstellen.", companyLogo:"Unternehmenslogo" },
  es: { days:"días", quote:"PRESUPUESTO", invoice:"FACTURA", date:"Fecha", status:"Estado", client:"Cliente", serviceDetail:"Detalles del servicio", proposedBy:"Servicio ofrecido por", service:"Servicio", quantity:"Cantidad", unitPrice:"Precio unitario sin IVA", amountEx:"Importe sin IVA", totalEx:"Total sin IVA", vat:"IVA", totalInc:"Total con IVA", paymentTerms:"Condiciones de pago", paymentToAgree:"Condiciones de pago por acordar.", additional:"Información adicional", validFor:"Presupuesto válido durante", fromIssue:"desde la fecha de emisión.", workTerms:"Los servicios se realizarán según las condiciones acordadas con el cliente.", approval:"Conforme", clientSignature:"Fecha y firma del cliente:", companySignature:"Firma y sello de la empresa", generated:"Documento generado con ALR", photos:"Fotos del servicio", billedTo:"Facturado a", designation:"Concepto", total:"Total sin IVA", due:"Vencimiento", payment:"Pago", paymentMethod:"Método de pago", paymentDetails:"Los datos de pago se facilitarán.", dueDate:"Fecha de vencimiento", toSpecify:"Por especificar", company:"Su empresa", popup:"Permita las ventanas emergentes para generar el PDF.", companyLogo:"Logotipo de la empresa" },
  it: { days:"giorni", quote:"PREVENTIVO", invoice:"FATTURA", date:"Data", status:"Stato", client:"Cliente", serviceDetail:"Dettagli del servizio", proposedBy:"Servizio offerto da", service:"Servizio", quantity:"Quantità", unitPrice:"Prezzo unitario al netto IVA", amountEx:"Importo al netto IVA", totalEx:"Totale al netto IVA", vat:"IVA", totalInc:"Totale IVA inclusa", paymentTerms:"Condizioni di pagamento", paymentToAgree:"Condizioni di pagamento da concordare.", additional:"Informazioni aggiuntive", validFor:"Preventivo valido per", fromIssue:"dalla data di emissione.", workTerms:"I servizi saranno svolti secondo le modalità concordate con il cliente.", approval:"Approvato", clientSignature:"Data e firma del cliente:", companySignature:"Firma e timbro dell'azienda", generated:"Documento generato con ALR", photos:"Foto del servizio", billedTo:"Fatturato a", designation:"Descrizione", total:"Totale al netto IVA", due:"Scadenza", payment:"Pagamento", paymentMethod:"Metodo di pagamento", paymentDetails:"Le coordinate di pagamento saranno comunicate.", dueDate:"Data di scadenza", toSpecify:"Da specificare", company:"La vostra azienda", popup:"Consentire le finestre popup per generare il PDF.", companyLogo:"Logo aziendale" },
  pt: { days:"dias", quote:"ORÇAMENTO", invoice:"FATURA", date:"Data", status:"Estado", client:"Cliente", serviceDetail:"Detalhes do serviço", proposedBy:"Serviço prestado por", service:"Serviço", quantity:"Quantidade", unitPrice:"Preço unitário sem IVA", amountEx:"Valor sem IVA", totalEx:"Total sem IVA", vat:"IVA", totalInc:"Total com IVA", paymentTerms:"Condições de pagamento", paymentToAgree:"Condições de pagamento a acordar.", additional:"Informações adicionais", validFor:"Orçamento válido por", fromIssue:"a partir da data de emissão.", workTerms:"Os serviços serão realizados de acordo com as condições acordadas com o cliente.", approval:"De acordo", clientSignature:"Data e assinatura do cliente:", companySignature:"Assinatura e carimbo da empresa", generated:"Documento gerado com ALR", photos:"Fotografias do serviço", billedTo:"Faturado a", designation:"Descrição", total:"Total sem IVA", due:"Vencimento", payment:"Pagamento", paymentMethod:"Método de pagamento", paymentDetails:"Os dados de pagamento serão comunicados.", dueDate:"Data de vencimento", toSpecify:"A especificar", company:"A sua empresa", popup:"Permita janelas pop-up para gerar o PDF.", companyLogo:"Logótipo da empresa" },
};
const documentText = (language, key) => documentTranslations[language]?.[key] || documentTranslations.fr[key] || key;
const documentLocale = { fr:"fr-FR", ro:"ro-RO", en:"en-GB", de:"de-DE", es:"es-ES", it:"it-IT", pt:"pt-PT" };
const formatDocumentMoney = (value, language, currency = "EUR") => new Intl.NumberFormat(documentLocale[language] || "fr-FR", { style:"currency", currency: /^[A-Z]{3}$/.test(currency || "") ? currency : "EUR" }).format(value);
const formatDocumentDate = (value, language) => { if (!value) return "—"; const date = new Date(`${value}T12:00:00`); return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(documentLocale[language] || "fr-FR", { dateStyle:"medium" }).format(date); };

const languageNames = {fr:"Français",ro:"Română",en:"English",de:"Deutsch",es:"Español",it:"Italiano",pt:"Português"};
const extraTranslations = {
  ro: {
    "Interventions aujourd'hui":"Intervenții astăzi", "Missions en cours":"Sarcini în desfășurare", "élément(s)":"element(e)",
    "Veuillez remplir tous les champs obligatoires.":"Vă rugăm să completați toate câmpurile obligatorii.", "Élément ajouté.":"Element adăugat.", "Modifications enregistrées.":"Modificările au fost salvate.",
    "Supprimer cet élément ? Cette action est définitive sur cet appareil.":"Ștergeți acest element? Acțiunea este definitivă pe acest dispozitiv.", "Élément supprimé.":"Element șters.",
    "Profil de l'entreprise enregistré sur cet appareil.":"Profilul firmei a fost salvat pe acest dispozitiv.", "Sauvegarde téléchargée.":"Copia de siguranță a fost descărcată.",
    "Sauvegarde importée, avec le profil de l'entreprise si présent.":"Copia de siguranță a fost importată, inclusiv profilul firmei dacă era prezent.", "Fichier de sauvegarde invalide.":"Fișier de backup invalid.",
    "Fermer le menu":"Închide meniul", "Ouvrir le menu":"Deschide meniul", "Retour au tableau de bord":"Înapoi la panoul de control", "Language":"Limbă",
    "Nom de l'entreprise":"Numele firmei", "Logo de l'entreprise":"Logo-ul firmei", "TVA intracommunautaire":"Cod TVA intracomunitar", "Interventions aujourd'hui":"Intervenții astăzi",
    "Ces informations sont actuellement enregistrées dans le stockage local de ce navigateur. Elles ne sont pas encore synchronisées entre plusieurs appareils ou utilisateurs.":"Aceste informații sunt salvate momentan în memoria locală a acestui browser. Ele nu sunt încă sincronizate între dispozitive sau utilizatori.",
    "Le logo et les coordonnées du profil de l'entreprise seront repris dans le PDF. Le numéro est proposé automatiquement et reste modifiable. Vérifiez le taux de TVA applicable avant émission.":"Logo-ul și datele de contact din profilul firmei vor fi incluse în PDF. Numărul este generat automat și poate fi modificat. Verificați cota TVA aplicabilă înainte de emitere.",
    "Choisissez un logo de 2 Mo maximum.":"Alegeți un logo de maximum 2 MB.", "Aperçu du logo":"Previzualizare logo", "Retirer le logo":"Elimină logo-ul", "Impossible de lire une des photos.":"Una dintre fotografii nu a putut fi citită.", "Jusqu'à 4 photos. Elles seront optimisées pour le document PDF.":"Până la 4 fotografii. Acestea vor fi optimizate pentru documentul PDF.", "Retirer la photo":"Elimină fotografia"
  },
  en: {
    "Interventions aujourd'hui":"Today's jobs", "Missions en cours":"Tasks in progress", "Veuillez remplir tous les champs obligatoires.":"Please fill in all required fields.", "Élément ajouté.":"Item added.", "Modifications enregistrées.":"Changes saved.",
    "Supprimer cet élément ? Cette action est définitive sur cet appareil.":"Delete this item? This action is permanent on this device.", "Élément supprimé.":"Item deleted.", "Profil de l'entreprise enregistré sur cet appareil.":"Company profile saved on this device.",
    "Sauvegarde téléchargée.":"Backup downloaded.", "Sauvegarde importée, avec le profil de l'entreprise si présent.":"Backup imported, including the company profile if present.", "Fichier de sauvegarde invalide.":"Invalid backup file.",
    "Fermer le menu":"Close menu", "Ouvrir le menu":"Open menu", "Retour au tableau de bord":"Back to dashboard", "Language":"Language", "Nom de l'entreprise":"Company name", "Logo de l'entreprise":"Company logo",
    "TVA intracommunautaire":"EU VAT number", "Ces informations sont actuellement enregistrées dans le stockage local de ce navigateur. Elles ne sont pas encore synchronisées entre plusieurs appareils ou utilisateurs.":"This information is currently stored locally in this browser. It is not yet synchronised across devices or users.",
    "Le logo et les coordonnées du profil de l'entreprise seront repris dans le PDF. Le numéro est proposé automatiquement et reste modifiable. Vérifiez le taux de TVA applicable avant émission.":"The company logo and contact details from the company profile will appear in the PDF. The number is generated automatically and can be edited. Check the applicable VAT rate before issuing.",
    "Choisissez un logo de 2 Mo maximum.":"Choose a logo no larger than 2 MB.", "Aperçu du logo":"Logo preview", "Retirer le logo":"Remove logo", "Impossible de lire une des photos.":"One of the photos could not be read.", "Jusqu'à 4 photos. Elles seront optimisées pour le document PDF.":"Up to 4 photos. They will be optimised for the PDF document.", "Retirer la photo":"Remove photo"
  },
  de: {
    "Interventions aujourd'hui":"Heutige Einsätze", "Missions en cours":"Laufende Aufgaben", "Veuillez remplir tous les champs obligatoires.":"Bitte füllen Sie alle Pflichtfelder aus.", "Élément ajouté.":"Eintrag hinzugefügt.", "Modifications enregistrées.":"Änderungen gespeichert.",
    "Supprimer cet élément ? Cette action est définitive sur cet appareil.":"Diesen Eintrag löschen? Diese Aktion ist auf diesem Gerät endgültig.", "Élément supprimé.":"Eintrag gelöscht.", "Profil de l'entreprise enregistré sur cet appareil.":"Unternehmensprofil auf diesem Gerät gespeichert.", "Sauvegarde téléchargée.":"Sicherung heruntergeladen.", "Sauvegarde importée, avec le profil de l'entreprise si présent.":"Sicherung importiert, einschließlich Unternehmensprofil, falls vorhanden.", "Fichier de sauvegarde invalide.":"Ungültige Sicherungsdatei.",
    "Fermer le menu":"Menü schließen", "Ouvrir le menu":"Menü öffnen", "Retour au tableau de bord":"Zurück zum Dashboard", "Language":"Sprache", "Nom de l'entreprise":"Firmenname", "Logo de l'entreprise":"Firmenlogo", "TVA intracommunautaire":"Umsatzsteuer-ID",
    "Ces informations sont actuellement enregistrées dans le stockage local de ce navigateur. Elles ne sont pas encore synchronisées entre plusieurs appareils ou utilisateurs.":"Diese Informationen werden derzeit lokal in diesem Browser gespeichert. Sie werden noch nicht zwischen Geräten oder Benutzern synchronisiert.",
    "Le logo et les coordonnées du profil de l'entreprise seront repris dans le PDF. Le numéro est proposé automatiquement et reste modifiable. Vérifiez le taux de TVA applicable avant émission.":"Das Logo und die Kontaktdaten aus dem Unternehmensprofil werden in das PDF übernommen. Die Nummer wird automatisch vorgeschlagen und kann geändert werden. Prüfen Sie vor der Ausstellung den geltenden Mehrwertsteuersatz.",
    "Choisissez un logo de 2 Mo maximum.":"Wählen Sie ein Logo mit höchstens 2 MB.", "Aperçu du logo":"Logo-Vorschau", "Retirer le logo":"Logo entfernen", "Impossible de lire une des photos.":"Ein Foto konnte nicht gelesen werden.", "Jusqu'à 4 photos. Elles seront optimisées pour le document PDF.":"Bis zu 4 Fotos. Sie werden für das PDF optimiert.", "Retirer la photo":"Foto entfernen"
  },
  es: {
    "Interventions aujourd'hui":"Servicios de hoy", "Missions en cours":"Tareas en curso", "Veuillez remplir tous les champs obligatoires.":"Complete todos los campos obligatorios.", "Élément ajouté.":"Elemento añadido.", "Modifications enregistrées.":"Cambios guardados.",
    "Supprimer cet élément ? Cette action est définitive sur cet appareil.":"¿Eliminar este elemento? Esta acción es definitiva en este dispositivo.", "Élément supprimé.":"Elemento eliminado.", "Profil de l'entreprise enregistré sur cet appareil.":"Perfil de la empresa guardado en este dispositivo.", "Sauvegarde téléchargée.":"Copia de seguridad descargada.", "Sauvegarde importée, avec le profil de l'entreprise si présent.":"Copia de seguridad importada, incluido el perfil de la empresa si estaba presente.", "Fichier de sauvegarde invalide.":"Archivo de copia de seguridad no válido.",
    "Fermer le menu":"Cerrar menú", "Ouvrir le menu":"Abrir menú", "Retour au tableau de bord":"Volver al panel", "Language":"Idioma", "Nom de l'entreprise":"Nombre de la empresa", "Logo de l'entreprise":"Logotipo de la empresa", "TVA intracommunautaire":"NIF-IVA intracomunitario",
    "Ces informations sont actuellement enregistrées dans le stockage local de ce navigateur. Elles ne sont pas encore synchronisées entre plusieurs appareils ou utilisateurs.":"Esta información está guardada localmente en este navegador. Todavía no está sincronizada entre distintos dispositivos o usuarios.",
    "Le logo et les coordonnées du profil de l'entreprise seront repris dans le PDF. Le numéro est proposé automatiquement et reste modifiable. Vérifiez le taux de TVA applicable avant émission.":"El logotipo y los datos de contacto del perfil de la empresa aparecerán en el PDF. El número se propone automáticamente y se puede modificar. Compruebe el tipo de IVA aplicable antes de emitirlo.",
    "Choisissez un logo de 2 Mo maximum.":"Elija un logotipo de un máximo de 2 MB.", "Aperçu du logo":"Vista previa del logotipo", "Retirer le logo":"Quitar logotipo", "Impossible de lire une des photos.":"No se pudo leer una de las fotos.", "Jusqu'à 4 photos. Elles seront optimisées pour le document PDF.":"Hasta 4 fotos. Se optimizarán para el documento PDF.", "Retirer la photo":"Quitar foto"
  },
  it: {
    "Interventions aujourd'hui":"Interventi di oggi", "Missions en cours":"Attività in corso", "Veuillez remplir tous les champs obligatoires.":"Compilare tutti i campi obbligatori.", "Élément ajouté.":"Elemento aggiunto.", "Modifications enregistrées.":"Modifiche salvate.",
    "Supprimer cet élément ? Cette action est définitive sur cet appareil.":"Eliminare questo elemento? L'azione è definitiva su questo dispositivo.", "Élément supprimé.":"Elemento eliminato.", "Profil de l'entreprise enregistré sur cet appareil.":"Profilo aziendale salvato su questo dispositivo.", "Sauvegarde téléchargée.":"Backup scaricato.", "Sauvegarde importée, avec le profil de l'entreprise si présent.":"Backup importato, incluso il profilo aziendale se presente.", "Fichier de sauvegarde invalide.":"File di backup non valido.",
    "Fermer le menu":"Chiudi menu", "Ouvrir le menu":"Apri menu", "Retour au tableau de bord":"Torna alla dashboard", "Language":"Lingua", "Nom de l'entreprise":"Nome dell'azienda", "Logo de l'entreprise":"Logo aziendale", "TVA intracommunautaire":"Partita IVA intracomunitaria",
    "Ces informations sont actuellement enregistrées dans le stockage local de ce navigateur. Elles ne sont pas encore synchronisées entre plusieurs appareils ou utilisateurs.":"Queste informazioni sono attualmente salvate nella memoria locale di questo browser. Non sono ancora sincronizzate tra dispositivi o utenti.",
    "Le logo et les coordonnées du profil de l'entreprise seront repris dans le PDF. Le numéro est proposé automatiquement et reste modifiable. Vérifiez le taux de TVA applicable avant émission.":"Il logo e i recapiti del profilo aziendale saranno inclusi nel PDF. Il numero viene proposto automaticamente e può essere modificato. Verificare l'aliquota IVA applicabile prima dell'emissione.",
    "Choisissez un logo de 2 Mo maximum.":"Scegliere un logo di massimo 2 MB.", "Aperçu du logo":"Anteprima del logo", "Retirer le logo":"Rimuovi logo", "Impossible de lire une des photos.":"Impossibile leggere una delle foto.", "Jusqu'à 4 photos. Elles seront optimisées pour le document PDF.":"Fino a 4 foto. Saranno ottimizzate per il documento PDF.", "Retirer la photo":"Rimuovi foto"
  },
  pt: {
    "Interventions aujourd'hui":"Serviços de hoje", "Missions en cours":"Tarefas em curso", "Veuillez remplir tous les champs obligatoires.":"Preencha todos os campos obrigatórios.", "Élément ajouté.":"Elemento adicionado.", "Modifications enregistrées.":"Alterações guardadas.",
    "Supprimer cet élément ? Cette action est définitive sur cet appareil.":"Eliminar este elemento? Esta ação é definitiva neste dispositivo.", "Élément supprimé.":"Elemento eliminado.", "Profil de l'entreprise enregistré sur cet appareil.":"Perfil da empresa guardado neste dispositivo.", "Sauvegarde téléchargée.":"Cópia de segurança transferida.", "Sauvegarde importée, avec le profil de l'entreprise si présent.":"Cópia de segurança importada, incluindo o perfil da empresa se existir.", "Fichier de sauvegarde invalide.":"Ficheiro de cópia de segurança inválido.",
    "Fermer le menu":"Fechar menu", "Ouvrir le menu":"Abrir menu", "Retour au tableau de bord":"Voltar ao painel", "Language":"Idioma", "Nom de l'entreprise":"Nome da empresa", "Logo de l'entreprise":"Logótipo da empresa", "TVA intracommunautaire":"Número de IVA intracomunitário",
    "Ces informations sont actuellement enregistrées dans le stockage local de ce navigateur. Elles ne sont pas encore synchronisées entre plusieurs appareils ou utilisateurs.":"Estas informações estão atualmente guardadas localmente neste navegador. Ainda não estão sincronizadas entre dispositivos ou utilizadores.",
    "Le logo et les coordonnées du profil de l'entreprise seront repris dans le PDF. Le numéro est proposé automatiquement et reste modifiable. Vérifiez le taux de TVA applicable avant émission.":"O logótipo e os contactos do perfil da empresa serão incluídos no PDF. O número é sugerido automaticamente e pode ser alterado. Verifique a taxa de IVA aplicável antes da emissão.",
    "Choisissez un logo de 2 Mo maximum.":"Escolha um logótipo com, no máximo, 2 MB.", "Aperçu du logo":"Pré-visualização do logótipo", "Retirer le logo":"Remover logótipo", "Impossible de lire une des photos.":"Não foi possível ler uma das fotografias.", "Jusqu'à 4 photos. Elles seront optimisées pour le document PDF.":"Até 4 fotografias. Serão otimizadas para o documento PDF.", "Retirer la photo":"Remover fotografia"
  }
};

// ALR i18n completion: translations for remaining interface messages and labels.
const alrTranslationCompletion = {
  fr: { "Si aucune image de logo n'est ajoutée, ALR crée automatiquement un logo avec les initiales et le nom de votre entreprise. La couleur principale des documents est utilisée pour le personnaliser.": "Si aucune image de logo n'est ajoutée, ALR crée automatiquement un logo avec les initiales et le nom de votre entreprise. La couleur principale des documents est utilisée pour le personnaliser." },
  ro: { "Si aucune image de logo n'est ajoutée, ALR crée automatiquement un logo avec les initiales et le nom de votre entreprise. La couleur principale des documents est utilisée pour le personnaliser.": "Dacă nu adaugi o imagine, ALR creează automat un logo din inițialele și numele firmei. Culoarea principală a documentelor este folosită pentru personalizare." },
  en: { "Si aucune image de logo n'est ajoutée, ALR crée automatiquement un logo avec les initiales et le nom de votre entreprise. La couleur principale des documents est utilisée pour le personnaliser.": "If no logo image is uploaded, ALR automatically creates a logo using your company initials and name. The main document color is used to personalize it." },
  de: { "Si aucune image de logo n'est ajoutée, ALR crée automatiquement un logo avec les initiales et le nom de votre entreprise. La couleur principale des documents est utilisée pour le personnaliser.": "Wenn kein Logo-Bild hochgeladen wird, erstellt ALR automatisch ein Logo aus den Initialen und dem Namen Ihres Unternehmens. Die Hauptfarbe der Dokumente wird zur Gestaltung verwendet." },
  es: { "Si aucune image de logo n'est ajoutée, ALR crée automatiquement un logo avec les initiales et le nom de votre entreprise. La couleur principale des documents est utilisée pour le personnaliser.": "Si no se carga una imagen, ALR crea automáticamente un logotipo con las iniciales y el nombre de la empresa. Se utiliza el color principal de los documentos para personalizarlo." },
  it: { "Si aucune image de logo n'est ajoutée, ALR crée automatiquement un logo avec les initiales et le nom de votre entreprise. La couleur principale des documents est utilisée pour le personnaliser.": "Se non viene caricata un'immagine, ALR crea automaticamente un logo con le iniziali e il nome dell'azienda. Per personalizzarlo viene utilizzato il colore principale dei documenti." },
  pt: { "Si aucune image de logo n'est ajoutée, ALR crée automatiquement un logo avec les initiales et le nom de votre entreprise. La couleur principale des documents est utilisée pour le personnaliser.": "Se não for carregada uma imagem, o ALR cria automaticamente um logótipo com as iniciais e o nome da empresa. A cor principal dos documentos é utilizada para o personalizar." },

  ro: {
    "Project ALR":"Proiectul ALR", "ALR · Prototype":"ALR · Prototip", "SERVICES":"SERVICII", "Ces informations sont actuellement enregistrées dans le stockage local de ce navigateur. Elles ne sont pas encore synchronisées entre plusieurs appareils ou utilisateurs.":"Aceste informații sunt salvate momentan în memoria locală a acestui browser. Ele nu sunt încă sincronizate între mai multe dispozitive sau utilizatori.", "Le logo et les coordonnées du profil de l'entreprise seront repris dans le PDF. Le numéro est proposé automatiquement et reste modifiable. Vérifiez le taux de TVA applicable avant émission.":"Logo-ul și datele de contact din profilul firmei vor fi incluse în PDF. Numărul este propus automat și poate fi modificat. Verificați cota TVA aplicabilă înainte de emitere.", "Fermer le menu":"Închide meniul", "Ouvrir le menu":"Deschide meniul", "Language":"Limbă", "Nom de l'entreprise":"Numele firmei", "Logo de l'entreprise":"Logo-ul firmei", "TVA intracommunautaire":"TVA intracomunitară", "Choisissez un logo de 2 Mo maximum.":"Alegeți un logo de maximum 2 MB.", "Aperçu du logo":"Previzualizare logo", "Retirer le logo":"Elimină logo-ul", "Impossible de lire une des photos.":"Una dintre fotografii nu a putut fi citită.", "Jusqu'à 4 photos. Elles seront optimisées pour le document PDF.":"Maximum 4 fotografii. Acestea vor fi optimizate pentru documentul PDF.", "Retirer la photo":"Elimină fotografia", "Interventions aujourd'hui":"Intervenții astăzi", "Missions en cours":"Sarcini în desfășurare", "Veuillez remplir tous les champs obligatoires.":"Completați toate câmpurile obligatorii.", "Élément ajouté.":"Element adăugat.", "Modifications enregistrées.":"Modificările au fost salvate.", "Supprimer cet élément ? Cette action est définitive sur cet appareil.":"Ștergeți acest element? Acțiunea este definitivă pe acest dispozitiv.", "Élément supprimé.":"Element șters.", "Profil de l'entreprise enregistré sur cet appareil.":"Profilul firmei a fost salvat pe acest dispozitiv.", "Sauvegarde téléchargée.":"Copia de siguranță a fost descărcată.", "Sauvegarde importée, avec le profil de l'entreprise si présent.":"Copia de siguranță a fost importată, inclusiv profilul firmei dacă era prezent.", "Fichier de sauvegarde invalide.":"Fișier de backup invalid."
  },
  en: {
    "Project ALR":"ALR Project", "ALR · Prototype":"ALR · Prototype", "SERVICES":"SERVICES", "Ces informations sont actuellement enregistrées dans le stockage local de ce navigateur. Elles ne sont pas encore synchronisées entre plusieurs appareils ou utilisateurs.":"This information is currently stored locally in this browser. It is not yet synchronised across multiple devices or users.", "Le logo et les coordonnées du profil de l'entreprise seront repris dans le PDF. Le numéro est proposé automatiquement et reste modifiable. Vérifiez le taux de TVA applicable avant émission.":"The company logo and contact details from the company profile will be included in the PDF. The number is suggested automatically and can be changed. Check the applicable VAT rate before issuing.", "Fermer le menu":"Close menu", "Ouvrir le menu":"Open menu", "Language":"Language", "Nom de l'entreprise":"Company name", "Logo de l'entreprise":"Company logo", "TVA intracommunautaire":"EU VAT number", "Choisissez un logo de 2 Mo maximum.":"Choose a logo no larger than 2 MB.", "Aperçu du logo":"Logo preview", "Retirer le logo":"Remove logo", "Impossible de lire une des photos.":"One of the photos could not be read.", "Jusqu'à 4 photos. Elles seront optimisées pour le document PDF.":"Up to 4 photos. They will be optimised for the PDF document.", "Retirer la photo":"Remove photo", "Interventions aujourd'hui":"Today's jobs", "Missions en cours":"Tasks in progress", "Veuillez remplir tous les champs obligatoires.":"Please complete all required fields.", "Élément ajouté.":"Item added.", "Modifications enregistrées.":"Changes saved.", "Supprimer cet élément ? Cette action est définitive sur cet appareil.":"Delete this item? This action is permanent on this device.", "Élément supprimé.":"Item deleted.", "Profil de l'entreprise enregistré sur cet appareil.":"Company profile saved on this device.", "Sauvegarde téléchargée.":"Backup downloaded.", "Sauvegarde importée, avec le profil de l'entreprise si présent.":"Backup imported, including the company profile if present.", "Fichier de sauvegarde invalide.":"Invalid backup file."
  },
  de: {
    "Project ALR":"ALR-Projekt", "ALR · Prototype":"ALR · Prototyp", "SERVICES":"DIENSTLEISTUNGEN", "Ces informations sont actuellement enregistrées dans le stockage local de ce navigateur. Elles ne sont pas encore synchronisées entre plusieurs appareils ou utilisateurs.":"Diese Informationen werden derzeit lokal in diesem Browser gespeichert. Sie werden noch nicht zwischen mehreren Geräten oder Benutzern synchronisiert.", "Le logo et les coordonnées du profil de l'entreprise seront repris dans le PDF. Le numéro est proposé automatiquement et reste modifiable. Vérifiez le taux de TVA applicable avant émission.":"Das Firmenlogo und die Kontaktdaten aus dem Unternehmensprofil werden in das PDF übernommen. Die Nummer wird automatisch vorgeschlagen und kann geändert werden. Prüfen Sie vor der Ausstellung den geltenden Mehrwertsteuersatz.", "Fermer le menu":"Menü schließen", "Ouvrir le menu":"Menü öffnen", "Language":"Sprache", "Nom de l'entreprise":"Unternehmensname", "Logo de l'entreprise":"Unternehmenslogo", "TVA intracommunautaire":"Umsatzsteuer-Identifikationsnummer", "Choisissez un logo de 2 Mo maximum.":"Wählen Sie ein Logo mit höchstens 2 MB.", "Aperçu du logo":"Logo-Vorschau", "Retirer le logo":"Logo entfernen", "Impossible de lire une des photos.":"Eines der Fotos konnte nicht gelesen werden.", "Jusqu'à 4 photos. Elles seront optimisées pour le document PDF.":"Bis zu 4 Fotos. Sie werden für das PDF-Dokument optimiert.", "Retirer la photo":"Foto entfernen", "Interventions aujourd'hui":"Einsätze heute", "Missions en cours":"Laufende Aufgaben", "Veuillez remplir tous les champs obligatoires.":"Bitte füllen Sie alle Pflichtfelder aus.", "Élément ajouté.":"Eintrag hinzugefügt.", "Modifications enregistrées.":"Änderungen gespeichert.", "Supprimer cet élément ? Cette action est définitive sur cet appareil.":"Diesen Eintrag löschen? Diese Aktion ist auf diesem Gerät endgültig.", "Élément supprimé.":"Eintrag gelöscht.", "Profil de l'entreprise enregistré sur cet appareil.":"Unternehmensprofil auf diesem Gerät gespeichert.", "Sauvegarde téléchargée.":"Sicherung heruntergeladen.", "Sauvegarde importée, avec le profil de l'entreprise si présent.":"Sicherung importiert, einschließlich des Unternehmensprofils, falls vorhanden.", "Fichier de sauvegarde invalide.":"Ungültige Sicherungsdatei."
  },
  es: {
    "Project ALR":"Proyecto ALR", "ALR · Prototype":"ALR · Prototipo", "SERVICES":"SERVICIOS", "Ces informations sont actuellement enregistrées dans le stockage local de ce navigateur. Elles ne sont pas encore synchronisées entre plusieurs appareils ou utilisateurs.":"Esta información está guardada actualmente de forma local en este navegador. Todavía no está sincronizada entre varios dispositivos o usuarios.", "Le logo et les coordonnées du profil de l'entreprise seront repris dans le PDF. Le numéro est proposé automatiquement et reste modifiable. Vérifiez le taux de TVA applicable avant émission.":"El logotipo y los datos de contacto del perfil de la empresa se incluirán en el PDF. El número se propone automáticamente y se puede modificar. Compruebe el tipo de IVA aplicable antes de emitirlo.", "Fermer le menu":"Cerrar menú", "Ouvrir le menu":"Abrir menú", "Language":"Idioma", "Nom de l'entreprise":"Nombre de la empresa", "Logo de l'entreprise":"Logotipo de la empresa", "TVA intracommunautaire":"IVA intracomunitario", "Choisissez un logo de 2 Mo maximum.":"Elija un logotipo de un máximo de 2 MB.", "Aperçu du logo":"Vista previa del logotipo", "Retirer le logo":"Quitar logotipo", "Impossible de lire une des photos.":"No se pudo leer una de las fotos.", "Jusqu'à 4 photos. Elles seront optimisées pour le document PDF.":"Hasta 4 fotos. Se optimizarán para el documento PDF.", "Retirer la photo":"Quitar foto", "Interventions aujourd'hui":"Servicios de hoy", "Missions en cours":"Tareas en curso", "Veuillez remplir tous les champs obligatoires.":"Complete todos los campos obligatorios.", "Élément ajouté.":"Elemento añadido.", "Modifications enregistrées.":"Cambios guardados.", "Supprimer cet élément ? Cette action est définitive sur cet appareil.":"¿Eliminar este elemento? Esta acción es definitiva en este dispositivo.", "Élément supprimé.":"Elemento eliminado.", "Profil de l'entreprise enregistré sur cet appareil.":"Perfil de la empresa guardado en este dispositivo.", "Sauvegarde téléchargée.":"Copia de seguridad descargada.", "Sauvegarde importée, avec le profil de l'entreprise si présent.":"Copia de seguridad importada, incluido el perfil de la empresa si estaba presente.", "Fichier de sauvegarde invalide.":"Archivo de copia de seguridad no válido."
  },
  it: {
    "Project ALR":"Progetto ALR", "ALR · Prototype":"ALR · Prototipo", "SERVICES":"SERVIZI", "Ces informations sont actuellement enregistrées dans le stockage local de ce navigateur. Elles ne sont pas encore synchronisées entre plusieurs appareils ou utilisateurs.":"Queste informazioni sono attualmente salvate localmente in questo browser. Non sono ancora sincronizzate tra più dispositivi o utenti.", "Le logo et les coordonnées du profil de l'entreprise seront repris dans le PDF. Le numéro est proposé automatiquement et reste modifiable. Vérifiez le taux de TVA applicable avant émission.":"Il logo e i recapiti del profilo aziendale saranno inclusi nel PDF. Il numero viene proposto automaticamente e può essere modificato. Verificare l'aliquota IVA applicabile prima dell'emissione.", "Fermer le menu":"Chiudi menu", "Ouvrir le menu":"Apri menu", "Language":"Lingua", "Nom de l'entreprise":"Nome dell'azienda", "Logo de l'entreprise":"Logo aziendale", "TVA intracommunautaire":"Partita IVA intracomunitaria", "Choisissez un logo de 2 Mo maximum.":"Scegliere un logo di massimo 2 MB.", "Aperçu du logo":"Anteprima del logo", "Retirer le logo":"Rimuovi logo", "Impossible de lire une des photos.":"Impossibile leggere una delle foto.", "Jusqu'à 4 photos. Elles seront optimisées pour le document PDF.":"Fino a 4 foto. Saranno ottimizzate per il documento PDF.", "Retirer la photo":"Rimuovi foto", "Interventions aujourd'hui":"Interventi di oggi", "Missions en cours":"Attività in corso", "Veuillez remplir tous les champs obligatoires.":"Compilare tutti i campi obbligatori.", "Élément ajouté.":"Elemento aggiunto.", "Modifications enregistrées.":"Modifiche salvate.", "Supprimer cet élément ? Cette action est définitive sur cet appareil.":"Eliminare questo elemento? L'azione è definitiva su questo dispositivo.", "Élément supprimé.":"Elemento eliminato.", "Profil de l'entreprise enregistré sur cet appareil.":"Profilo aziendale salvato su questo dispositivo.", "Sauvegarde téléchargée.":"Backup scaricato.", "Sauvegarde importée, avec le profil de l'entreprise si présent.":"Backup importato, incluso il profilo aziendale se presente.", "Fichier de sauvegarde invalide.":"File di backup non valido."
  },
  pt: {
    "Project ALR":"Projeto ALR", "ALR · Prototype":"ALR · Protótipo", "SERVICES":"SERVIÇOS", "Ces informations sont actuellement enregistrées dans le stockage local de ce navigateur. Elles ne sont pas encore synchronisées entre plusieurs appareils ou utilisateurs.":"Estas informações estão atualmente guardadas localmente neste navegador. Ainda não estão sincronizadas entre vários dispositivos ou utilizadores.", "Le logo et les coordonnées du profil de l'entreprise seront repris dans le PDF. Le numéro est proposé automatiquement et reste modifiable. Vérifiez le taux de TVA applicable avant émission.":"O logótipo e os contactos do perfil da empresa serão incluídos no PDF. O número é sugerido automaticamente e pode ser alterado. Verifique a taxa de IVA aplicável antes da emissão.", "Fermer le menu":"Fechar menu", "Ouvrir le menu":"Abrir menu", "Language":"Idioma", "Nom de l'entreprise":"Nome da empresa", "Logo de l'entreprise":"Logótipo da empresa", "TVA intracommunautaire":"Número de IVA intracomunitário", "Choisissez un logo de 2 Mo maximum.":"Escolha um logótipo com, no máximo, 2 MB.", "Aperçu du logo":"Pré-visualização do logótipo", "Retirer le logo":"Remover logótipo", "Impossible de lire une des photos.":"Não foi possível ler uma das fotografias.", "Jusqu'à 4 photos. Elles seront optimisées pour le document PDF.":"Até 4 fotografias. Serão otimizadas para o documento PDF.", "Retirer la photo":"Remover fotografia", "Interventions aujourd'hui":"Serviços de hoje", "Missions en cours":"Tarefas em curso", "Veuillez remplir tous les champs obligatoires.":"Preencha todos os campos obrigatórios.", "Élément ajouté.":"Elemento adicionado.", "Modifications enregistrées.":"Alterações guardadas.", "Supprimer cet élément ? Cette action est définitive sur cet appareil.":"Eliminar este elemento? Esta ação é definitiva neste dispositivo.", "Élément supprimé.":"Elemento eliminado.", "Profil de l'entreprise enregistré sur cet appareil.":"Perfil da empresa guardado neste dispositivo.", "Sauvegarde téléchargée.":"Cópia de segurança transferida.", "Sauvegarde importée, avec le profil de l'entreprise si présent.":"Cópia de segurança importada, incluindo o perfil da empresa, se existir.", "Fichier de sauvegarde invalide.":"Ficheiro de cópia de segurança inválido."
  }
};
Object.entries(alrTranslationCompletion).forEach(([locale, entries]) => {
  extraTranslations[locale] = { ...(extraTranslations[locale] || {}), ...entries };
});

const translate = (language, value) => extraTranslations[language]?.[value] || translations[language]?.[value] || value;

function Field({ field, value, onChange, language = 'fr' }) {
  const [key, label, type, required, options] = field;
  const common = {
    id: key,
    value: value ?? "",
    required: !!required,
    onChange: (e) => onChange(key, e.target.value),
  };
  return (
    <label className="form-field" htmlFor={key}>
      <span>{translate(language, label)}{required ? " *" : ""}</span>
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
                window.alert(translate(language, "Choisissez un logo de 2 Mo maximum."));
                event.target.value = "";
                return;
              }
              const reader = new FileReader();
              reader.onload = () => onChange(key, reader.result);
              reader.readAsDataURL(file);
            }}
          />
          {value && <div style={{ width: "180px", height: "110px", maxWidth: "100%", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", border: "1px solid #dfe7f1", borderRadius: "10px", padding: "8px", background: "#fff" }}><img className="logo-preview" src={value} alt={translate(language, "Aperçu du logo")} style={{ display: "block", width: "auto", height: "auto", maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} /></div>}
          {value && <button type="button" className="secondary-button logo-remove" onClick={() => onChange(key, "")}>{translate(language, "Retirer le logo")}</button>}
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
                .catch(() => window.alert(translate(language, "Impossible de lire une des photos.")));
              event.target.value = "";
            }}
          />
          <small>{translate(language, "Jusqu'à 4 photos. Elles seront optimisées pour le document PDF.")}</small>
          {Array.isArray(value) && value.length > 0 && (
            <div className="photo-previews">
              {value.map((photo, index) => (
                <div className="photo-preview" key={index}>
                  <img src={photo} alt={`Photo ${index + 1}`} />
                  <button type="button" onClick={() => onChange(key, value.filter((_, i) => i !== index))} aria-label={`${translate(language, "Retirer la photo")} ${index + 1}`}>×</button>
                </div>
              ))}
            </div>
          )}
        </>
      ) : type === "textarea" ? <textarea {...common} rows="3" /> :
        type === "select" ? <select {...common}>
          <option value="">{translate(language, "Sélectionner...")}</option>
          {(options || []).map((option) => {
            const optionValue = typeof option === "string" ? option : option.value;
            const optionLabel = typeof option === "string" ? option : option.label;
            return <option key={optionValue} value={optionValue}>{translate(language, optionLabel)}</option>;
          })}
        </select> :
        <input {...common} type={type} min={type === "number" ? "0" : undefined} step={type === "number" ? "0.01" : undefined} />}
    </label>
  );
}

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [data, setData] = useState(readSaved);
  const unreadCount = (data.notifications || []).filter((item) => item.status === "Necitită").length;
  const [companyProfile, setCompanyProfile] = useState(readCompanyProfile);
  const [profileForm, setProfileForm] = useState(readCompanyProfile);
  const [profileEditing, setProfileEditing] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [notice, setNotice] = useState("");
  const [replacementChoices, setReplacementChoices] = useState({});
  const [replacementEditing, setReplacementEditing] = useState({});
  const [language, setLanguage] = useState(() => localStorage.getItem("alr-language-v1") || "fr");
  const t = (value) => translate(language, value);

  const current = modules.find((item) => item[0] === page) || modules[0];
  const definition = definitions[page];

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem("alr-language-v1", language);
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setEditing(null);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [language]);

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
    setNotice(t("Profil de l'entreprise enregistré sur cet appareil."));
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
      setNotice(t("Veuillez remplir tous les champs obligatoires."));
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
      ...(page === "missions" && editing === "new" && item.assignedTo ? {
        notifications: [
          ...(old.notifications || []),
          {
            id: makeId(), taskId: item.id, recipient: item.assignedTo,
            title: "Solicitare de sarcină", responseStatus: "În așteptare",
            message: `Ai primit sarcina „${item.title}” la ${item.location}, pentru data ${item.date || "nespecificată"}. Verifică detaliile și acceptă sau refuză.`,
            date: item.date || today(), status: "Necitită", createdAt: new Date().toISOString(),
          },
        ],
      } : {}),
    }));
    setEditing(null);
    setNotice(editing === "new" ? "Élément ajouté." : "Modifications enregistrées.");
  };

  const respondToTask = (notification, accepted) => {
    const refusalReason = accepted ? "" : (window.prompt("De ce refuzi sarcina? Scrie motivul:", "Nu sunt disponibil") || "").trim();
    if (!accepted && !refusalReason) return;
    const task = data.missions.find((entry) => entry.id === notification.taskId);
    if (!task) {
      setNotice("Sarcina asociată solicitării nu mai există.");
      return;
    }
    setData((old) => ({
      ...old,
      missions: accepted
        ? old.missions.map((entry) => entry.id === task.id ? { ...entry, assignmentStatus: "Acceptată", status: entry.status || "À faire" } : entry)
        : old.missions,
      notifications: [
        ...(old.notifications || []).map((entry) => entry.id === notification.id
          ? { ...entry, responseStatus: accepted ? "Acceptată" : "Refuzată", refusalReason, status: "Citită", respondedAt: new Date().toISOString() }
          : entry),
        {
          id: makeId(), taskId: task.id, recipient: "Administrator",
          title: accepted ? "Sarcină acceptată" : "Sarcină refuzată",
          message: accepted
            ? `${notification.recipient} a acceptat sarcina „${task.title}”.`
            : `${notification.recipient} a refuzat sarcina „${task.title}”. Motiv: ${refusalReason}. Alege alt angajat.`,
          refusalReason, date: task.date || today(), status: "Necitită", createdAt: new Date().toISOString(),
        },
      ],
    }));
    setNotice(accepted ? "Ai acceptat sarcina." : "Refuzul a fost trimis administratorului.");
  };

  const reassignTask = (notification) => {
    const employee = (window.prompt("Numele noului angajat pentru această sarcină:") || "").trim();
    if (!employee) return;
    const task = data.missions.find((entry) => entry.id === notification.taskId);
    if (!task) return;
    setData((old) => ({
      ...old,
      missions: old.missions.map((entry) => entry.id === task.id
        ? { ...entry, assignedTo: employee, assignmentStatus: "În așteptarea răspunsului" }
        : entry),
      notifications: [
        ...(old.notifications || []),
        {
          id: makeId(), taskId: task.id, recipient: employee,
          title: "Solicitare de sarcină", responseStatus: "În așteptare",
          message: `Administratorul te-a desemnat pentru sarcina „${task.title}” la ${task.location}. Acceptă sau refuză solicitarea.`,
          date: task.date || today(), status: "Necitită", createdAt: new Date().toISOString(),
        },
        {
          id: makeId(), taskId: task.id, recipient: "Administrator",
          title: "Sarcină redistribuită",
          message: `Sarcina „${task.title}” a fost propusă lui ${employee}. Se așteaptă răspunsul.`,
          date: task.date || today(), status: "Necitită", createdAt: new Date().toISOString(),
        },
      ],
    }));
    setNotice(`Solicitarea a fost trimisă către ${employee}.`);
  };

  const updateAbsenceStatus = (item, status) => {
    setData((old) => ({
      ...old,
      absences: old.absences.map((entry) => entry.id === item.id
        ? { ...entry, status, reviewedAt: new Date().toISOString() }
        : entry),
    }));
    setNotice(status === "Accepté" ? "Absența a fost aprobată." : "Cererea a fost respinsă.");
  };

  const assignReplacement = (item) => {
    const replacement = replacementChoices[item.id];
    if (!replacement) {
      setNotice("Alege un angajat înainte de confirmare.");
      return;
    }
    if (replacement === item.replacementEmployee) {
      setNotice("Acest angajat este deja înlocuitorul.");
      return;
    }
    const conflicts = data.schedule.filter((slot) =>
      slot.date === item.date &&
      String(slot.employee || "").trim().toLowerCase() === replacement.trim().toLowerCase() &&
      !(slot.replacementFor === item.employee && slot.date === item.date)
    );
    if (conflicts.length && !window.confirm(`${replacement} are deja ${conflicts.length} tură/ture în program în această zi. Verifică orele înainte să continui. Trimiți totuși solicitarea?`)) return;

    const matchingSlots = data.schedule.filter((slot) =>
      slot.date === item.date && (
        String(slot.employee || "").trim().toLowerCase() === String(item.employee || "").trim().toLowerCase() ||
        (slot.replacementFor === item.employee && (!item.replacementEmployee || String(slot.employee || "").trim().toLowerCase() === item.replacementEmployee.trim().toLowerCase()))
      )
    );
    const requestId = makeId();
    setData((old) => ({
      ...old,
      absences: old.absences.map((entry) => entry.id === item.id
        ? { ...entry, proposedReplacement: replacement, replacementStatus: "În așteptarea răspunsului", replacementRequestId: requestId }
        : entry),
      notifications: [
        ...(old.notifications || []),
        {
          id: requestId, absenceId: item.id, recipient: replacement,
          title: "Solicitare de înlocuire", responseStatus: "În așteptare",
          message: `Administratorul te propune ca înlocuitor pentru ${item.employee} la ${matchingSlots[0]?.location || "locația stabilită"}. Program propus: ${matchingSlots[0]?.start || "—"}${matchingSlots[0]?.end ? `–${matchingSlots[0].end}` : ""}. Acceptă sau refuză solicitarea.`,
          date: item.date, status: "Necitită", createdAt: new Date().toISOString(),
        },
      ],
    }));
    setReplacementEditing((old) => ({ ...old, [item.id]: false }));
    setNotice(`Solicitarea a fost trimisă către ${replacement}. Programul se actualizează după acceptare.`);
  };

  const respondToReplacement = (notification, accepted) => {
    const refusalReason = accepted ? "" : (window.prompt("De ce refuzi această înlocuire? Alege/descrie motivul:", "Nu sunt disponibil") || "Motiv neprecizat").trim();
    if (!accepted && !refusalReason) return;
    const absence = data.absences.find((entry) => entry.id === notification.absenceId);
    if (!absence) {
      setNotice("Absența asociată solicitării nu mai există.");
      return;
    }
    const previousReplacement = absence.replacementEmployee || null;
    const matchingSlots = data.schedule.filter((slot) =>
      slot.date === absence.date && (
        String(slot.employee || "").trim().toLowerCase() === String(absence.employee || "").trim().toLowerCase() ||
        (slot.replacementFor === absence.employee && (!previousReplacement || String(slot.employee || "").trim().toLowerCase() === previousReplacement.trim().toLowerCase()))
      )
    );
    setData((old) => ({
      ...old,
      absences: old.absences.map((entry) => entry.id === absence.id
        ? accepted
          ? { ...entry, replacementEmployee: notification.recipient, proposedReplacement: "", replacementStatus: "Confirmat", replacementAt: new Date().toISOString(), replacementHistory: [...(entry.replacementHistory || []), { from: previousReplacement, to: notification.recipient, changedAt: new Date().toISOString() }] }
          : { ...entry, proposedReplacement: "", replacementStatus: "Refuzat", replacementRequestId: "" }
        : entry),
      schedule: accepted ? old.schedule.map((slot) =>
        slot.date === absence.date && (
          String(slot.employee || "").trim().toLowerCase() === String(absence.employee || "").trim().toLowerCase() ||
          (slot.replacementFor === absence.employee && (!previousReplacement || String(slot.employee || "").trim().toLowerCase() === previousReplacement.trim().toLowerCase()))
        ) ? { ...slot, employee: notification.recipient, replacementFor: absence.employee } : slot
      ) : old.schedule,
      notifications: [
        ...old.notifications.map((entry) => entry.id === notification.id
          ? { ...entry, responseStatus: accepted ? "Acceptată" : "Refuzată", refusalReason: accepted ? "" : refusalReason, status: "Citită", respondedAt: new Date().toISOString() }
          : entry),
        {
          id: makeId(), recipient: "Administrator", title: accepted ? "Înlocuire acceptată" : "Înlocuire refuzată",
          message: accepted
            ? `${notification.recipient} a acceptat înlocuirea pentru absența lui ${absence.employee}. Programul a fost actualizat.`
            : `${notification.recipient} a refuzat înlocuirea pentru absența lui ${absence.employee}. Motiv: ${refusalReason}. Alege alt angajat.`,
          absenceId: absence.id, refusalReason: accepted ? "" : refusalReason,
          date: absence.date, status: "Necitită", createdAt: new Date().toISOString(),
        },
        ...(accepted && previousReplacement ? [{
          id: makeId(), recipient: previousReplacement, title: "Modificare repartizare",
          message: `Nu mai ești repartizat(ă) ca înlocuitor pentru absența lui ${absence.employee} din ${absence.date}.`,
          date: absence.date, status: "Necitită", createdAt: new Date().toISOString(),
        }] : []),
      ],
    }));
    setNotice(accepted ? `Tura a fost acceptată de ${notification.recipient}, iar programul a fost actualizat.` : `${notification.recipient} a refuzat. Alege alt înlocuitor.`);
  };

  const moveToTrash = (sourcePage, item) => ({
    id: makeId(), sourcePage, sourceLabel: modules.find((entry) => entry[0] === sourcePage)?.[1] || sourcePage,
    item, deletedAt: new Date().toISOString(),
  });

  const deleteItem = (item) => {
    if (!window.confirm("Muți acest element în Coșul de gunoi? Îl vei putea restaura sau șterge definitiv de acolo.")) return;
    setData((old) => ({
      ...old,
      [page]: old[page].filter((x) => x.id !== item.id),
      trash: [...(old.trash || []), moveToTrash(page, item)],
    }));
    setNotice("Element mutat în Coșul de gunoi.");
  };

  const restoreTrashItem = (entry) => {
    setData((old) => ({
      ...old,
      [entry.sourcePage]: [...(old[entry.sourcePage] || []), entry.item],
      trash: old.trash.filter((x) => x.id !== entry.id),
    }));
    setSelectedIds((old) => old.filter((id) => id !== entry.id));
    setNotice("Element restaurat.");
  };

  const permanentlyDeleteTrashItem = (entry) => {
    if (entry.sourcePage === "invoices") {
      setNotice("Această factură este protejată. Configurează mai întâi regulile legale de păstrare pentru țara firmei.");
      return;
    }
    if (!window.confirm("Ștergi definitiv acest element? Acțiunea nu poate fi anulată.")) return;
    setData((old) => ({ ...old, trash: old.trash.filter((x) => x.id !== entry.id) }));
    setNotice("Element șters definitiv.");
  };

  const emptyTrash = () => {
    const removable = (data.trash || []).filter((entry) => entry.sourcePage !== "invoices");
    const protectedCount = (data.trash || []).length - removable.length;
    if (!removable.length) {
      setNotice("Coșul nu conține elemente care pot fi șterse definitiv.");
      return;
    }
    if (!window.confirm(`Ștergi definitiv ${removable.length} element(e) din Coșul de gunoi? ${protectedCount ? `${protectedCount} factură(e) protejată(e) vor fi păstrate.` : ""}`)) return;
    const removableIds = new Set(removable.map((entry) => entry.id));
    setData((old) => ({ ...old, trash: old.trash.filter((entry) => !removableIds.has(entry.id)) }));
    setNotice(`${removable.length} element(e) șters(e) definitiv. ${protectedCount ? `${protectedCount} factură(e) au rămas protejate.` : ""}`);
  };

  const rows = definition ? data[page].filter((item) =>
    JSON.stringify(item).toLowerCase().includes(search.toLowerCase())
  ) : [];
  const visibleSelected = rows.length > 0 && rows.every((item) => selectedIds.includes(item.id));
  const toggleSelectAll = (checked) => setSelectedIds(checked ? rows.map((item) => item.id) : []);
  const toggleSelected = (id, checked) => setSelectedIds((old) => checked ? [...new Set([...old, id])] : old.filter((x) => x !== id));
  const bulkAction = () => {
    const selected = rows.filter((item) => selectedIds.includes(item.id));
    if (!selected.length) return;
    if (page === "trash") {
      const removable = selected.filter((entry) => entry.sourcePage !== "invoices");
      const protectedCount = selected.length - removable.length;
      if (!removable.length) { setNotice("Elementele selectate sunt protejate pentru păstrare."); return; }
      if (!window.confirm(`Ștergi definitiv ${removable.length} element(e) selectat(e)? ${protectedCount ? `${protectedCount} factură(e) protejată(e) vor rămâne.` : ""}`)) return;
      const ids = new Set(removable.map((entry) => entry.id));
      setData((old) => ({ ...old, trash: old.trash.filter((entry) => !ids.has(entry.id)) }));
      setSelectedIds([]);
      setNotice(`${removable.length} element(e) șters(e) definitiv. ${protectedCount ? `${protectedCount} element(e) protejat(e) au rămas.` : ""}`);
      return;
    }
    if (!window.confirm(`Muți ${selected.length} element(e) selectat(e) în Coșul de gunoi?`)) return;
    const ids = new Set(selected.map((item) => item.id));
    setData((old) => ({ ...old, [page]: old[page].filter((item) => !ids.has(item.id)), trash: [...(old.trash || []), ...selected.map((item) => moveToTrash(page, item))] }));
    setSelectedIds([]);
    setNotice(`${selected.length} element(e) mutat(e) în Coșul de gunoi.`);
  };

  const counts = useMemo(() => ({
    employees: data.employees.filter((x) => x.status !== "Inactif").length,
    locations: data.locations.length,
    schedule: data.schedule.filter((x) => x.date === today()).length,
    missions: data.missions.filter((x) => x.status !== "Terminée").length,
    absences: data.absences.filter((x) => x.status === "À examiner").length,
    stockAlerts: data.stock.filter((x) => x.alert !== "" && x.alert != null && Number(x.quantity) <= Number(x.alert)).length,
  }), [data]);

  const downloadQuotePdf = (quote) => {
    const doc = (key) => documentText(language, key);
    const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[char]));
    const ht = Number(quote.amount || 0);
    const rate = Number(quote.vatRate ?? 20);
    const vat = ht * rate / 100;
    const ttc = ht + vat;
    const money = (value) => formatDocumentMoney(value, language, companyProfile.currency || "EUR");
    const documentColor = /^#[0-9a-fA-F]{6}$/.test(companyProfile.documentColor || "") ? companyProfile.documentColor : "#1769dc";
    const photosHtml = Array.isArray(quote.photos) && quote.photos.length
      ? `<section class="photos"><h2>${doc("photos")}</h2><div class="photo-grid">${quote.photos.map((photo, index) => `<img src="${photo}" alt="${doc("photos")} ${index + 1}">`).join("")}</div></section>`
      : "";
    const companyName = quote.companyName || companyProfile.name || doc("company");
    const companyAddress = quote.companyAddress || [companyProfile.address, [companyProfile.postalCode, companyProfile.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
    const companyPhone = quote.companyPhone || companyProfile.phone || "";
    const companyEmail = quote.companyEmail || companyProfile.email || "";
    const companyLogo = quote.companyLogo || companyProfile.logo || "";
    const html = `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><title>${doc("quote")} ${escapeHtml(quote.number)}</title>
      <style>
        *{box-sizing:border-box}
        body{font-family:Arial,Helvetica,sans-serif;color:#172b4d;margin:0;padding:34px;background:#fff;line-height:1.45;font-size:12px}
        .document{max-width:900px;margin:0 auto}
        .brand-row{display:flex;align-items:center;justify-content:space-between;gap:24px;padding-bottom:22px;border-bottom:2px solid ${documentColor}}
        .brand-logo{width:auto;height:auto;max-width:170px;max-height:92px;object-fit:contain;display:block;flex:0 0 auto}.generated-logo{width:170px;min-height:76px;display:flex;align-items:center;gap:10px;color:${documentColor};font-family:Arial,Helvetica,sans-serif}.generated-logo-mark{width:48px;height:48px;flex:0 0 48px;border:2px solid ${documentColor};border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:800;letter-spacing:-1px}.generated-logo-name{max-width:112px;font-size:15px;line-height:1.12;font-weight:800;overflow-wrap:anywhere}.generated-logo small{display:block;margin-top:4px;font-size:8px;letter-spacing:1.4px;color:#718096;font-weight:700}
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
        .grand-total td{background:${documentColor};color:#fff;font-size:18px;font-weight:bold;border:0;padding:13px 10px}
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
        ${companyLogo ? `<img class="brand-logo" src="${companyLogo}" alt="${doc("companyLogo")}">` : `<div class="generated-logo"><span class="generated-logo-mark">${escapeHtml(getCompanyInitials(companyName))}</span><span class="generated-logo-name">${escapeHtml(companyName)}<small>COMPANY</small></span></div>`}
        <div class="company">
          <strong>${escapeHtml(companyName)}</strong>
          ${escapeHtml(companyAddress)}<br>
          ${escapeHtml(companyPhone)}${companyPhone && companyEmail ? " · " : ""}${escapeHtml(companyEmail)}
          ${companyProfile.siret ? `<br>SIRET : ${escapeHtml(companyProfile.siret)}` : ""}
          ${companyProfile.vatNumber ? `<br>TVA : ${escapeHtml(companyProfile.vatNumber)}` : ""}
          ${companyProfile.legalForm ? `<br>${escapeHtml(companyProfile.legalForm)}` : ""}
          ${companyProfile.registrationNumber ? `<br>${escapeHtml(companyProfile.registrationNumber)}` : ""}
          ${companyProfile.bankName ? `<br>${escapeHtml(companyProfile.bankName)}` : ""}
          ${companyProfile.bic ? ` · BIC : ${escapeHtml(companyProfile.bic)}` : ""}
        </div>
      </header>
      <section class="document-title">
        <h1>${doc("quote")}</h1>
        <div class="quote-meta"><span class="quote-number">N° ${escapeHtml(quote.number || "—")}</span><br>
          ${doc("date")} : ${escapeHtml(formatDocumentDate(quote.date, language))}<br>${doc("status")} : ${escapeHtml(translate(language, quote.status || "Brouillon"))}
        </div>
      </section>
      <section class="info-grid">
        <div class="info-box"><div class="eyebrow">${doc("client")}</div><strong>${escapeHtml(quote.client || "—")}</strong><p>${escapeHtml(quote.clientAddress || "")}</p></div>
        <div class="info-box"><div class="eyebrow">${doc("serviceDetail")}</div><strong>${escapeHtml(quote.description || "—")}</strong><p>${doc("proposedBy")} ${escapeHtml(companyName)}</p></div>
      </section>
      <table><thead><tr><th>${doc("service")}</th><th class="right">${doc("quantity")}</th><th class="right">${doc("unitPrice")}</th><th class="right">${doc("amountEx")}</th></tr></thead>
      <tbody><tr><td>${escapeHtml(quote.description || doc("service"))}</td><td class="right">1</td><td class="right">${money(ht)}</td><td class="right">${money(ht)}</td></tr></tbody></table>
      ${photosHtml}
      <section class="totals-wrap"><table class="totals">
        <tr><td>${doc("totalEx")}</td><td class="right">${money(ht)}</td></tr>
        <tr><td>${doc("vat")} (${rate.toString().replace(".", ",")} %)</td><td class="right">${money(vat)}</td></tr>
        <tr class="grand-total"><td>${doc("totalInc")}</td><td class="right">${money(ttc)}</td></tr>
      </table></section>
      <section class="bottom-grid">
        <div><h2>${doc("paymentTerms")}</h2><p>${escapeHtml(quote.paymentTerms || companyProfile.paymentTerms || doc("paymentToAgree"))}</p></div>
        <div><h2>${doc("additional")}</h2><p>${doc("validFor")} ${escapeHtml(quote.validity || `30 ${doc("days")}`)} ${doc("fromIssue")}</p><p>${doc("workTerms")}</p></div>
      </section>
      <section class="signature-grid">
        <div class="signature"><strong>${doc("approval")}</strong><div>${doc("clientSignature")}</div><div class="signature-line"></div></div>
        <div class="signature"><strong>${doc("companySignature")}</strong><div class="signature-line"></div></div>
      </section>
      ${companyProfile.footerNote ? `<div class="footer">${escapeHtml(companyProfile.footerNote)}</div>` : ""}
      <div class="footer">${escapeHtml(companyName)} · ${doc("generated")}</div>
      <script>window.onload=()=>window.print();</script>
      </main></body></html>`;
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      setNotice(doc("popup"));
      return;
    }
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const downloadInvoicePdf = (invoice) => {
    const doc = (key) => documentText(language, key);
    const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[char]));
    const ht = Number(invoice.amount || 0);
    const rate = Number(invoice.vatRate ?? 20);
    const vat = ht * rate / 100;
    const ttc = ht + vat;
    const money = (value) => formatDocumentMoney(value, language, companyProfile.currency || "EUR");
    const documentColor = /^#[0-9a-fA-F]{6}$/.test(companyProfile.documentColor || "") ? companyProfile.documentColor : "#1769dc";
    const companyName = companyProfile.name || doc("company");
    const companyAddress = [companyProfile.address, [companyProfile.postalCode, companyProfile.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
    const html = `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><title>${doc("invoice")} ${escapeHtml(invoice.number)}</title>
      <style>
        *{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#172b4d;margin:0;padding:34px;background:#fff;line-height:1.45;font-size:12px}
        .document{max-width:900px;margin:0 auto}.brand-row{display:flex;align-items:center;justify-content:space-between;gap:24px;padding-bottom:22px;border-bottom:2px solid ${documentColor}}
        .brand-logo{width:auto;height:auto;max-width:170px;max-height:92px;object-fit:contain;display:block;flex:0 0 auto}.generated-logo{width:170px;min-height:76px;display:flex;align-items:center;gap:10px;color:${documentColor};font-family:Arial,Helvetica,sans-serif}.generated-logo-mark{width:48px;height:48px;flex:0 0 48px;border:2px solid ${documentColor};border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:800;letter-spacing:-1px}.generated-logo-name{max-width:112px;font-size:15px;line-height:1.12;font-weight:800;overflow-wrap:anywhere}.generated-logo small{display:block;margin-top:4px;font-size:8px;letter-spacing:1.4px;color:#718096;font-weight:700}
        .company{margin-left:auto;text-align:right;color:#52647b;font-size:11px;line-height:1.65}.company strong{display:block;color:#173b68;font-size:18px;margin-bottom:3px}
        .title{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin:25px 0 18px}h1{font-size:28px;letter-spacing:1px;color:#173b68;margin:0}
        .meta{text-align:right;color:#61738a;line-height:1.7}.pill{display:inline-block;padding:7px 12px;border-radius:20px;background:#edf4ff;color:#1769dc;font-weight:bold}
        .info{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:18px 0 24px}.box{padding:15px 16px;border:1px solid #dfe7f1;border-radius:10px;min-height:88px}
        .eyebrow{font-size:9px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;color:#7a8ba1;margin-bottom:8px}.box strong{display:block;font-size:14px;color:#173b68;margin-bottom:5px}
        table{width:100%;border-collapse:collapse;margin:18px 0}th{background:#edf4ff;color:#173b68;text-align:left;font-size:11px}th,td{padding:12px 11px;border-bottom:1px solid #e1e8f1}.right{text-align:right}
        .totals{width:310px;margin:18px 0 18px auto}.totals td{padding:9px 10px}.grand td{background:${documentColor};color:#fff;font-size:18px;font-weight:bold;border:0;padding:13px 10px}
        .payment{margin-top:30px;padding:15px;border:1px solid #dfe7f1;border-radius:9px;color:#52647b}.payment strong{color:#173b68}
        .footer{margin-top:35px;text-align:center;color:#8a98a9;font-size:9px}
        @page{size:A4;margin:12mm}@media print{body{padding:0}.document{max-width:none}.brand-row,.info,.payment{break-inside:avoid}}
      </style></head><body><main class="document">
      <header class="brand-row">
        ${companyProfile.logo ? `<img class="brand-logo" src="${companyProfile.logo}" alt="${doc("companyLogo")}">` : `<div class="generated-logo"><span class="generated-logo-mark">${escapeHtml(getCompanyInitials(companyName))}</span><span class="generated-logo-name">${escapeHtml(companyName)}<small>COMPANY</small></span></div>`}
        <div class="company"><strong>${escapeHtml(companyName)}</strong>${escapeHtml(companyAddress)}<br>
          ${escapeHtml(companyProfile.phone || "")}${companyProfile.phone && companyProfile.email ? " · " : ""}${escapeHtml(companyProfile.email || "")}
          ${companyProfile.siret ? `<br>SIRET : ${escapeHtml(companyProfile.siret)}` : ""}${companyProfile.vatNumber ? `<br>TVA : ${escapeHtml(companyProfile.vatNumber)}` : ""}
          ${companyProfile.legalForm ? `<br>${escapeHtml(companyProfile.legalForm)}` : ""}${companyProfile.registrationNumber ? `<br>${escapeHtml(companyProfile.registrationNumber)}` : ""}
          ${companyProfile.bankName ? `<br>${escapeHtml(companyProfile.bankName)}` : ""}${companyProfile.bic ? ` · BIC : ${escapeHtml(companyProfile.bic)}` : ""}
        </div>
      </header>
      <section class="title"><h1>${doc("invoice")}</h1><div class="meta"><span class="pill">N° ${escapeHtml(invoice.number)}</span><br>${doc("date")} : ${escapeHtml(formatDocumentDate(invoice.date, language))}<br>${doc("due")} : ${escapeHtml(formatDocumentDate(invoice.dueDate, language))}<br>${doc("status")} : ${escapeHtml(translate(language, invoice.status || ""))}</div></section>
      <section class="info"><div class="box"><div class="eyebrow">${doc("billedTo")}</div><strong>${escapeHtml(invoice.client)}</strong>${escapeHtml(invoice.clientAddress || "")}</div>
      <div class="box"><div class="eyebrow">${doc("service")}</div><strong>${escapeHtml(invoice.description)}</strong></div></section>
      <table><thead><tr><th>${doc("designation")}</th><th class="right">${doc("quantity")}</th><th class="right">${doc("unitPrice")}</th><th class="right">${doc("totalEx")}</th></tr></thead>
      <tbody><tr><td>${escapeHtml(invoice.description)}</td><td class="right">1</td><td class="right">${money(ht)}</td><td class="right">${money(ht)}</td></tr></tbody></table>
      <table class="totals"><tr><td>${doc("totalEx")}</td><td class="right">${money(ht)}</td></tr><tr><td>${doc("vat")} (${rate.toString().replace(".", ",")} %)</td><td class="right">${money(vat)}</td></tr><tr class="grand"><td>${doc("totalInc")}</td><td class="right">${money(ttc)}</td></tr></table>
      <div class="payment"><strong>${doc("payment")}</strong><br>${doc("paymentMethod")} : ${escapeHtml(translate(language, invoice.paymentMethod || doc("toSpecify")))}<br>
      ${companyProfile.iban ? `IBAN : ${escapeHtml(companyProfile.iban)}` : doc("paymentDetails")}
      ${companyProfile.bankName ? `<br>${escapeHtml(companyProfile.bankName)}` : ""}${companyProfile.bic ? `<br>BIC : ${escapeHtml(companyProfile.bic)}` : ""}<br>
      ${doc("dueDate")} : ${escapeHtml(invoice.dueDate ? formatDocumentDate(invoice.dueDate, language) : doc("toSpecify"))}
      ${(invoice.paymentTerms || companyProfile.paymentTerms) ? `<br>${doc("paymentTerms")} : ${escapeHtml(invoice.paymentTerms || companyProfile.paymentTerms)}` : ""}</div>
      ${companyProfile.footerNote ? `<div class="footer">${escapeHtml(companyProfile.footerNote)}</div>` : ""}
      <div class="footer">${escapeHtml(companyName)} · ${doc("generated")}</div>
      <script>window.onload=()=>window.print();</script></main></body></html>`;
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      setNotice(doc("popup"));
      return;
    }
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const exportData = () => {
    // Sauvegarde complète : modules + profil de l'entreprise.
    const backup = {
      app: "ALR",
      backupVersion: 2,
      exportedAt: new Date().toISOString(),
      data,
      companyProfile,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "alr-sauvegarde.json";
    link.click();
    URL.revokeObjectURL(url);
    setNotice(t("Sauvegarde téléchargée."));
  };

  const importData = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        // Accepte les anciennes sauvegardes et le nouveau format complet.
        const importedData = parsed?.data && typeof parsed.data === "object"
          ? parsed.data
          : parsed;
        setData({ ...emptyData, ...importedData });
        if (parsed?.companyProfile && typeof parsed.companyProfile === "object") {
          const importedProfile = { ...emptyCompanyProfile, ...parsed.companyProfile };
          setCompanyProfile(importedProfile);
          setProfileForm(importedProfile);
        }
        setNotice(t("Sauvegarde importée, avec le profil de l'entreprise si présent."));
      } catch {
        setNotice(t("Fichier de sauvegarde invalide."));
      }
      event.target.value = "";
    };
    reader.readAsText(file);
  };

  return (
    <div className="app" lang={language}>
      {menuOpen && <button className="sidebar-overlay" aria-label={translate(language, "Fermer le menu")} onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-info">
            <div className="logo">ALR</div>
            <div><strong>Project ALR</strong><small>{t("Gestion des entreprises")}</small></div>
          </div>
          <button className="sidebar-close" onClick={() => setMenuOpen(false)} aria-label={translate(language, "Fermer le menu")}>×</button>
        </div>
        <p className="menu-title">{t("MENU PRINCIPAL")}</p>
        {modules.map(([id, name, icon]) => (
          <button key={id} className={page === id ? "nav active" : "nav"} onClick={() => navigateTo(id)}>
            <span className="nav-icon">{icon}</span>
            <span className="nav-label">{t(name)}</span>
            {id === "notifications" && unreadCount > 0 && (
              <span className="notification-badge" aria-label={`${unreadCount} notificări necitite`}>
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
        ))}
        <div className="sidebar-bottom">
          <small>ALR · Prototype</small>
          <button className="nav" onClick={exportData}><span>⇩</span>{t("Exporter les données")}</button>
          <label className="nav import-label"><span>⇧</span>{t("Importer une sauvegarde")}<input type="file" accept="application/json" onChange={importData} /></label>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={translate(language, "Ouvrir le menu")} aria-expanded={menuOpen}>☰</button>
          <h2>{t(current[1])}</h2>
          <label className="language-picker" title={t("Language")}>
            <span aria-hidden="true">🌐</span>
            <select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label={t("Language")}>
              {Object.entries(languageNames).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
            </select>
          </label>
          <div className="avatar">A</div>
        </header>
        {page !== "dashboard" && (
          <button className="floating-back" onClick={() => navigateTo("dashboard")} aria-label={t("Retour au tableau de bord")} title={t("Retour au tableau de bord")}>
            ←
          </button>
        )}

        <section className="content">
          <div className="welcome">
            <p>{t("ESPACE ENTREPRISE")}</p>
            <h1>{t("Bienvenue !")}</h1>
            <span>{t("Gérez toute votre activité depuis un seul endroit.")}</span>
          </div>

          {page === "dashboard" ? (
            <>
              <h3>{t("Activité de l'entreprise")}</h3>
              <div className="stats">
                {[
                  ["employees", "Employés", counts.employees],
                  ["locations", "Sites", counts.locations],
                  ["schedule", "Interventions aujourd'hui", counts.schedule],
                  ["missions", "Missions en cours", counts.missions],
                ].map(([id, name, value]) => (
                  <button className="card stat-card" key={id} onClick={() => navigateTo(id)}>
                    <span>{t(name)}</span><strong>{value}</strong><small>{t("Voir les détails →")}</small>
                  </button>
                ))}
              </div>

              <h3>{t("Modules de la plateforme")}</h3>
              <div className="modules">
                {modules.slice(1).map(([id, name, icon]) => (
                  <button className="module" key={id} onClick={() => navigateTo(id)}>
                    <span>{icon}</span>{t(name)}<b>→</b>
                  </button>
                ))}
              </div>
              <div className="dashboard-note">
                <strong>{t("Suivi rapide")}</strong>
                <p>{counts.absences} {t("signalement(s) à examiner")} · {counts.stockAlerts} {t("alerte(s) de stock.")}</p>
              </div>
            </>
          ) : page === "company" ? (
            <div className="company-profile card">
              <div className="profile-heading">
                <div>
                  <h3>{t("Profil de l'entreprise")}</h3>
                  <p>{t("Renseignez ces informations une seule fois. Elles seront reprises automatiquement dans vos prochains devis PDF.")}</p>
                </div>
                {!profileEditing && <button className="primary-button" onClick={() => { setProfileForm({ ...companyProfile }); setProfileEditing(true); }}>{t("Modifier le profil")}</button>}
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
                      ["country", "Pays (code ISO)", "select", false, [
                        { value: "FR", label: "France" }, { value: "RO", label: "România" },
                        { value: "GB", label: "United Kingdom" }, { value: "DE", label: "Deutschland" },
                        { value: "ES", label: "España" }, { value: "IT", label: "Italia" },
                        { value: "PT", label: "Portugal" }, { value: "BE", label: "Belgique" },
                        { value: "NL", label: "Nederland" }, { value: "LU", label: "Luxembourg" },
                        { value: "CH", label: "Schweiz" }, { value: "AT", label: "Österreich" },
                        { value: "IE", label: "Ireland" }, { value: "PL", label: "Polska" },
                        { value: "US", label: "United States" }, { value: "CA", label: "Canada" }
                      ]],
                      ["currency", "Devise (code ISO)", "select", false, [
                        { value: "EUR", label: "Euro (EUR €)" }, { value: "RON", label: "Leu roumain (RON)" },
                        { value: "GBP", label: "Livre sterling (GBP £)" }, { value: "USD", label: "Dollar américain (USD $)" },
                        { value: "CHF", label: "Franc suisse (CHF)" }, { value: "CAD", label: "Dollar canadien (CAD $)" },
                        { value: "PLN", label: "Złoty polonais (PLN)" }
                      ]],
                      ["legalForm", "Forme juridique", "text"],
                      ["registrationNumber", "Numéro d'immatriculation", "text"],
                      ["bankName", "Nom de la banque", "text"],
                      ["bic", "BIC / SWIFT", "text"],
                      ["paymentTerms", "Conditions de paiement par défaut", "textarea"],
                      ["footerNote", "Mention personnalisée en pied de document", "textarea"],
                      ["documentColor", "Couleur principale des documents (hex.)", "text"],
                    ].map((field) => (
                      <Field key={field[0]} field={field} value={profileForm[field[0]]} onChange={(key, value) => setProfileForm((old) => ({ ...old, [key]: value }))} language={language} />
                    ))}
                  </div>
                  <p className="vat-note">{t("Si aucune image de logo n'est ajoutée, ALR crée automatiquement un logo avec les initiales et le nom de votre entreprise. La couleur principale des documents est utilisée pour le personnaliser.")}</p>
                  <p className="vat-note">{t("Ces informations sont actuellement enregistrées dans le stockage local de ce navigateur. Elles ne sont pas encore synchronisées entre plusieurs appareils ou utilisateurs.")}</p>
                  <div className="modal-actions">
                    <button type="button" className="secondary-button" onClick={() => setProfileEditing(false)}>{t("Annuler")}</button>
                    <button type="submit" className="primary-button">{t("Enregistrer le profil")}</button>
                  </div>
                </form>
              ) : (
                <div className="profile-summary">
                  <div className="profile-logo-box" style={{ width: "180px", height: "120px", maxWidth: "100%", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", padding: "10px", boxSizing: "border-box" }}>
                    {companyProfile.logo ? <img src={companyProfile.logo} alt={t("Logo de votre entreprise")} style={{ display: "block", width: "auto", height: "auto", maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} /> : <div style={{ display: "flex", alignItems: "center", gap: "10px", maxWidth: "100%", color: /^#[0-9a-fA-F]{6}$/.test(companyProfile.documentColor || "") ? companyProfile.documentColor : "#1769dc" }}><span style={{ width: "48px", height: "48px", flex: "0 0 48px", border: `2px solid ${/^#[0-9a-fA-F]{6}$/.test(companyProfile.documentColor || "") ? companyProfile.documentColor : "#1769dc"}`, borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "17px", fontWeight: 800 }}>{getCompanyInitials(companyProfile.name)}</span><strong style={{ fontSize: "14px", overflowWrap: "anywhere" }}>{companyProfile.name || "Votre entreprise"}</strong></div>}
                  </div>
                  <div className="profile-details">
                    <h4>{companyProfile.name || t("Nom de l'entreprise non renseigné")}</h4>
                    <p>{companyProfile.siret ? `SIRET : ${companyProfile.siret}` : t("SIRET non renseigné")}</p>
                    <p>{[companyProfile.address, companyProfile.postalCode, companyProfile.city].filter(Boolean).join(", ") || t("Adresse non renseignée")}</p>
                    <p>{[companyProfile.phone, companyProfile.email].filter(Boolean).join(" · ") || t("Coordonnées non renseignées")}</p>
                    <p>{companyProfile.vatNumber ? `TVA : ${companyProfile.vatNumber}` : t("Numéro de TVA non renseigné")}</p>
                    <p>{companyProfile.iban ? `IBAN : ${companyProfile.iban}` : t("IBAN non renseigné")}</p>
                    <p>{[companyProfile.legalForm, companyProfile.registrationNumber].filter(Boolean).join(" · ")}</p>
                    <p>{companyProfile.country || "FR"} · {companyProfile.currency || "EUR"}</p>
                  </div>
                </div>
              )}
            </div>
          ) : definition ? (
            <>
              <div className="section-heading">
                <div><h3>{t(current[1])}</h3><p>{t("Gérez les informations et suivez leur évolution.")}</p></div>
                {page !== "notifications" && <button className="primary-button" onClick={startAdd}>＋ {t("Ajouter")}</button>}
              </div>
              <div className="toolbar">
                {page === "notifications" && <p className="absence-help">Notificări demonstrative salvate local pe acest dispozitiv. Pentru livrare reală către telefonul angajatului va fi necesar backend și conturi de utilizator.</p>}
                {page === "trash" && <p className="absence-help">Elementele șterse ajung aici. Le poți restaura sau șterge definitiv. Facturile sunt protejate până la configurarea regulilor legale de păstrare.</p>}
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("Rechercher...")} aria-label={t("Rechercher...")} />
                <span>{rows.length} {t("élément(s)")}</span>
                {rows.length > 0 && <label className="bulk-select-label"><input type="checkbox" checked={visibleSelected} onChange={(event) => toggleSelectAll(event.target.checked)} /> Selectează tot</label>}
                {selectedIds.filter((id) => rows.some((row) => row.id === id)).length > 0 && <button className="danger-button" onClick={bulkAction}>{page === "trash" ? "Șterge definitiv selecția" : "Mută selecția în coș"} ({selectedIds.filter((id) => rows.some((row) => row.id === id)).length})</button>}
                {page === "trash" && <button className="danger-button" onClick={emptyTrash}>Golește coșul (șterge definitiv)</button>}
              </div>
              {rows.length ? (
                <div className="record-list">
                  {rows.map((item) => (
                    <article className="record-card" key={item.id}>
                      <label className="record-select"><input type="checkbox" checked={selectedIds.includes(item.id)} onChange={(event) => toggleSelected(item.id, event.target.checked)} aria-label={`Selectează ${definition.summary(item) || "element"}`} /></label>
                      <div className="record-main">
                        <div className="record-icon">{current[2]}</div>
                        <div className="record-text">
                          <strong>{definition.summary(item) || t("Sans titre")}</strong>
                          <p>{definition.subtitle(item) || t("Aucune information complémentaire")}</p>
                        </div>
                      </div>
                      {page === "absences" && (
                        <div className="absence-workflow">
                          <div className="absence-status-row">
                            <span className={`absence-pill ${item.status === "Accepté" ? "approved" : item.status === "Refusé" ? "rejected" : "pending"}`}>{item.status || "À examiner"}</span>
                            {item.replacementEmployee && <span className="replacement-confirmed">Înlocuitor: {item.replacementEmployee}</span>}
                            {item.proposedReplacement && <span className="replacement-confirmed">Solicitare trimisă către {item.proposedReplacement} · {item.replacementStatus || "În așteptare"}</span>}
                          </div>
                          {item.status === "À examiner" && (
                            <div className="absence-actions">
                              <button className="primary-button" onClick={() => updateAbsenceStatus(item, "Accepté")}>Aprobă absența</button>
                              <button className="danger-button" onClick={() => updateAbsenceStatus(item, "Refusé")}>Respinge</button>
                            </div>
                          )}
                          {item.status === "Accepté" && item.proposedReplacement && <div className="replacement-change-row"><small>Solicitare trimisă către {item.proposedReplacement}. Programul se actualizează după acceptare.</small></div>}
                          {item.status === "Accepté" && item.replacementEmployee && !item.proposedReplacement && !replacementEditing[item.id] && (
                            <div className="replacement-change-row">
                              <small>Înlocuitor repartizat. Poți schimba persoana dacă se modifică situația.</small>
                              <button className="secondary-button" onClick={() => {
                                setReplacementChoices((old) => ({ ...old, [item.id]: item.replacementEmployee }));
                                setReplacementEditing((old) => ({ ...old, [item.id]: true }));
                              }}>Schimbă înlocuitorul</button>
                            </div>
                          )}
                          {item.status === "Accepté" && ((!item.replacementEmployee && !item.proposedReplacement) || replacementEditing[item.id]) && (
                            <div className="replacement-panel">
                              <label htmlFor={`replacement-${item.id}`}>{item.replacementEmployee ? "Alege noul înlocuitor" : "Alege înlocuitorul"}</label>
                              <select id={`replacement-${item.id}`} value={replacementChoices[item.id] || ""} onChange={(event) => setReplacementChoices((old) => ({ ...old, [item.id]: event.target.value }))}>
                                <option value="">Selectează un angajat activ...</option>
                                {data.employees.filter((employee) => employee.status !== "Inactif").map((employee) => {
                                  const name = [employee.firstName, employee.lastName].filter(Boolean).join(" ");
                                  return name && name !== item.employee ? <option key={employee.id} value={name}>{name}{employee.location ? ` · ${employee.location}` : ""}</option> : null;
                                })}
                              </select>
                              <button className="primary-button" onClick={() => assignReplacement(item)}>{item.replacementEmployee ? "Salvează noul înlocuitor" : "Confirmă înlocuitorul"}</button>
                              {item.replacementEmployee && <button className="secondary-button" onClick={() => setReplacementEditing((old) => ({ ...old, [item.id]: false }))}>Anulează</button>}
                              <small>ALR avertizează dacă angajatul are deja ture în aceeași zi. Verifică orele înainte de confirmare.</small>
                              {item.replacementHistory?.length > 0 && <small>Modificări anterioare: {item.replacementHistory.map((h) => `${h.from || "—"} → ${h.to}`).join("; ")}</small>}
                            </div>
                          )}
                          {item.status === "Accepté" && !data.employees.some((employee) => employee.status !== "Inactif" && [employee.firstName, employee.lastName].filter(Boolean).join(" ") !== item.employee) && !item.replacementEmployee && <p className="absence-help">Nu există încă alți angajați activi în lista firmei. Adaugă angajați în modulul Angajați.</p>}
                        </div>
                      )}
                      <div className="record-actions">
                        {page === "trash" && <>
                          <span className="replacement-confirmed">{item.sourcePage === "invoices" ? "Document protejat pentru păstrare" : "În coșul de gunoi"}</span>
                          <button className="secondary-button" onClick={() => restoreTrashItem(item)}>Restaurează</button>
                          <button className="danger-button" disabled={item.sourcePage === "invoices"} onClick={() => permanentlyDeleteTrashItem(item)}>{item.sourcePage === "invoices" ? "Protejat" : "Șterge definitiv"}</button>
                        </>}
                        {page === "notifications" && item.title === "Solicitare de sarcină" && item.responseStatus === "În așteptare" && <div className="absence-actions">
                          <button className="primary-button" onClick={() => respondToTask(item, true)}>Acceptă sarcina</button>
                          <button className="danger-button" onClick={() => respondToTask(item, false)}>Refuză sarcina</button>
                        </div>}
                        {page === "notifications" && item.responseStatus && item.title === "Solicitare de sarcină" && item.responseStatus !== "În așteptare" && <span className="replacement-confirmed">Răspuns: {item.responseStatus}{item.refusalReason ? ` · Motiv: ${item.refusalReason}` : ""}</span>}
                        {page === "notifications" && item.recipient === "Administrator" && item.title === "Sarcină refuzată" && item.taskId && <button className="primary-button" onClick={() => reassignTask(item)}>Alege alt angajat</button>}
                        {page === "notifications" && item.title === "Solicitare de înlocuire" && item.responseStatus === "În așteptare" && <div className="absence-actions">
                          <button className="primary-button" onClick={() => respondToReplacement(item, true)}>Acceptă tura</button>
                          <button className="danger-button" onClick={() => respondToReplacement(item, false)}>Refuză tura</button>
                        </div>}
                        {page === "notifications" && item.responseStatus && item.responseStatus !== "În așteptare" && <span className="replacement-confirmed">Răspuns: {item.responseStatus}{item.refusalReason ? ` · Motiv: ${item.refusalReason}` : ""}</span>}
                        {page === "notifications" && item.recipient === "Administrator" && item.title === "Înlocuire refuzată" && item.absenceId && <button className="primary-button" onClick={() => { setPage("absences"); setNotice("Alege alt angajat din cererea de absență respinsă."); }}>Alege alt angajat</button>}
                        {page === "notifications" && item.status === "Necitită" && <button className="secondary-button" onClick={() => setData((old) => ({ ...old, notifications: old.notifications.map((n) => n.id === item.id ? { ...n, status: "Citită" } : n) }))}>Marchează citită</button>}
                        {page === "notifications" && <button className="danger-button" onClick={() => { if (window.confirm("Muți notificarea în Coșul de gunoi?")) setData((old) => ({ ...old, notifications: old.notifications.filter((n) => n.id !== item.id), trash: [...(old.trash || []), moveToTrash("notifications", item)] })); }}>Mută în coș</button>}
                        {page !== "notifications" && page === "quotes" && <button className="primary-button" onClick={() => downloadQuotePdf(item)}>PDF</button>}
                        {page !== "notifications" && page === "invoices" && <button className="primary-button" onClick={() => downloadInvoicePdf(item)}>PDF</button>}
                        {page !== "notifications" && page !== "trash" && <><button className="secondary-button" onClick={() => startEdit(item)}>{t("Modifier")}</button><button className="danger-button" onClick={() => deleteItem(item)}>{t("Supprimer")}</button></>}
                      </div>
                    </article>
                  ))}
                </div>
              ) : <div className="empty-state"><div>▤</div><h3>{t("Aucun élément pour le moment")}</h3><p>{t("Ajoutez votre premier élément pour commencer à utiliser ce module.")}</p>{page !== "notifications" && page !== "trash" && <button className="primary-button" onClick={startAdd}>＋ {t("Ajouter")} {t(definition.singular)}</button>}</div>}
            </>
          ) : (
            <div className="card page-card"><h3>{t("Rapports")}</h3>
              <p>{t("Vue synthétique de l'activité enregistrée dans ALR.")}</p>
              <div className="report-grid">
                {Object.entries({ [t("Employés actifs")]: counts.employees, [t("Sites")]: counts.locations, [t("Créneaux aujourd'hui")]: counts.schedule, [t("Missions non terminées")]: counts.missions, [t("Signalements à examiner")]: counts.absences, [t("Alertes de stock")]: counts.stockAlerts }).map(([label, value]) => <div className="report-tile" key={label}><span>{label}</span><strong>{value}</strong></div>)}
              </div>
              <button className="primary-button" onClick={exportData}>{t("Exporter les données")}</button>
            </div>
          )}
        </section>
      </main>

      <nav className="mobile-dock" aria-label="Navigare rapidă ALR">
        <button className={page === "dashboard" ? "dock-item active" : "dock-item"} onClick={() => navigateTo("dashboard")}><span>⌂</span><small>Acasă</small></button>
        <button className={page === "employees" ? "dock-item active" : "dock-item"} onClick={() => navigateTo("employees")}><span>♙</span><small>Personal</small></button>
        <button className={page === "schedule" ? "dock-item active" : "dock-item"} onClick={() => navigateTo("schedule")}><span>▦</span><small>Program</small></button>
        <button className={page === "notifications" ? "dock-item active" : "dock-item"} onClick={() => navigateTo("notifications")}><span className="dock-bell">🔔{unreadCount > 0 && <i>{unreadCount > 9 ? "9+" : unreadCount}</i>}</span><small>Notificări</small></button>
        <button className="dock-item" onClick={() => setMenuOpen(true)}><span>☷</span><small>Mai mult</small></button>
      </nav>

      {editing && definition && (
        <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setEditing(null); }}>
          <form className="modal" onSubmit={saveItem}>
            <div className="modal-heading"><div><p>ALR · {current[1]}</p><h2>{editing === "new" ? `${t("Ajouter")} ${t(definition.singular)}` : t("Modifier l'élément")}</h2></div><button type="button" className="modal-close" onClick={() => setEditing(null)}>×</button></div>
            <div className="form-grid">
              {definition.fields.map((field) => <Field key={field[0]} field={field} value={form[field[0]]} onChange={(key, value) => setForm((old) => ({ ...old, [key]: value }))} language={language} />)}
            </div>
            {(page === "quotes" || page === "invoices") && <p className="vat-note">{t("Le logo et les coordonnées du profil de l'entreprise seront repris dans le PDF. Le numéro est proposé automatiquement et reste modifiable. Vérifiez le taux de TVA applicable avant émission.")}</p>}
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setEditing(null)}>{t("Annuler")}</button><button type="submit" className="primary-button">{t("Enregistrer")}</button></div>
          </form>
        </div>
      )}
      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  );
}
