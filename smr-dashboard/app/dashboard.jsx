'use client'
import { useState, useEffect, useMemo, useCallback, useRef } from "react";

// ═══════════════════════════════════════════════════════════════════════════
// SMR ROVERETO — BUILDING SYSTEMS MAINTENANCE MANAGER v2.0
// Dashboard Gestione Impianti e Manutenzione
// ═══════════════════════════════════════════════════════════════════════════

// ── DESIGN TOKENS ────────────────────────────────────────────────────────
const T = {
  bg: "#06090F", surface: "#0C1219", card: "#111B27",
  cardAlt: "#162030", elevated: "#1A2740",
  accent: "#2E8BF7", accentHover: "#4DA0FF", accentDim: "rgba(46,139,247,0.12)",
  green: "#00C48C", greenDim: "rgba(0,196,140,0.12)",
  yellow: "#FFB020", yellowDim: "rgba(255,176,32,0.12)",
  red: "#FF4D4F", redDim: "rgba(255,77,79,0.12)",
  orange: "#FF7A2F",
  text: "#EFF3F8", textSec: "#8899AB", textDim: "#546476",
  border: "#1A2535", borderLight: "#243347",
  navy: "#1C2B4A", smrBlue: "#EBF2FA",
};

const font = "'Outfit', system-ui, sans-serif";

// ── MACRO-CATEGORIE SERVIZI ──────────────────────────────────────────────
const SERVIZI = [
  { cod: "01", nome: "Farmacie", icon: "💊", prefix: "FA" },
  { cod: "02", nome: "Parcheggi e Aree di Sosta", icon: "🅿️", prefix: "PA" },
  { cod: "03", nome: "Impianti Sportivi", icon: "🏟", prefix: "SP" },
  { cod: "04", nome: "Cimiteri", icon: "⛪", prefix: "CM" },
  { cod: "05", nome: "Teatri e Sale", icon: "🎭", prefix: "TS" },
  { cod: "06", nome: "Sede SMR", icon: "🏢", prefix: "SD" },
  { cod: "07", nome: "Sale Circoscrizionali", icon: "🏛", prefix: "SC" },
  { cod: "09", nome: "Videosorveglianza", icon: "📹", prefix: "VD" },
];

// ── CATEGORIE IMPIANTI ───────────────────────────────────────────────────
const CATEGORIE_IMPIANTI = [
  { cod: "ELE", nome: "Impianti Elettrici", icon: "⚡", desc: "Quadri generali/secondari, illuminazione, LED, terra" },
  { cod: "TEC", nome: "Impianti Tecnologici", icon: "⚙️", desc: "Cancelli automatici, centraline, irrigazione, sensori" },
  { cod: "IDR", nome: "Impianti Idraulici", icon: "💧", desc: "Tubazioni, fontane, irrigazione, scarichi, rubinetteria" },
  { cod: "SER", nome: "Serramenti e Infissi", icon: "🚪", desc: "Porte, finestre, cerniere, chiudiporta" },
  { cod: "EDI", nome: "Opere Edili / Involucro", icon: "🧱", desc: "Infiltrazioni, guaine, facciate, pavimenti, murature" },
  { cod: "ICT", nome: "Informatica e Reti", icon: "💻", desc: "PC, NUC, casse, reti, software" },
  { cod: "FAB", nome: "Opere da Fabbro", icon: "🔧", desc: "Serrature, inferriate, cancelletti, saldature" },
  { cod: "CLI", nome: "Climatizzazione / HVAC", icon: "❄️", desc: "Riscaldamento, condizionamento, ventilazione, caldaie" },
  { cod: "ASC", nome: "Ascensori / Montacarichi", icon: "⬆️", desc: "Ascensori, montacarichi, piattaforme elevatrici" },
  { cod: "AUD", nome: "Impianti Audio / Citofonici", icon: "🔊", desc: "Diffusione sonora, citofoni Commend, microfoni" },
  { cod: "ANT", nome: "Antincendio / Sicurezza", icon: "🔥", desc: "Estintori, porte REI, sprinkler, EVAC, rilevatori fumi" },
  { cod: "VDS", nome: "Videosorveglianza", icon: "📷", desc: "Telecamere, TLC, NVR, server, OCR targhe" },
  { cod: "ARR", nome: "Forniture e Arredi", icon: "🪑", desc: "Scaffali, tende, armadietti, espositori" },
  { cod: "PIT", nome: "Opere da Pittore", icon: "🎨", desc: "Tinteggiature, verniciature" },
  { cod: "FTV", nome: "Fotovoltaico / Energia", icon: "☀️", desc: "Pannelli, inverter, contatori produzione" },
  { cod: "GEL", nome: "Gruppi Elettrogeni / UPS", icon: "🔋", desc: "Continuità elettrica, batterie" },
  { cod: "VER", nome: "Aree Verdi / Pertinenze", icon: "🌿", desc: "Sfalcio, potature, recinzioni, segnaletica" },
];

// ── SITI SMR (ANAGRAFICA COMPLETA) ───────────────────────────────────────
const SITI_DEFAULT = [
  // FARMACIE
  { id:"FA01", servizio:"01", nome:"Farmacia Via Paoli", indirizzo:"Via Paoli, Rovereto" },
  { id:"FA02", servizio:"01", nome:"Farmacia Via Benacense", indirizzo:"Via Benacense, Rovereto" },
  { id:"FA03", servizio:"01", nome:"Farmacia Viale Trento", indirizzo:"Viale Trento, Rovereto" },
  { id:"FA04", servizio:"01", nome:"Farmacia Isera", indirizzo:"Via Cavalieri, Isera" },
  { id:"FA05", servizio:"01", nome:"Farmacia Via del Garda (Millennium)", indirizzo:"Via del Garda, Rovereto" },
  { id:"FA06", servizio:"01", nome:"Farmacia Lizzana", indirizzo:"Lizzana, Rovereto" },
  { id:"FA100", servizio:"01", nome:"Appartamenti Via Venezia", indirizzo:"Via Venezia, Rovereto" },
  // PARCHEGGI
  { id:"PA00", servizio:"02", nome:"Parcheggi in Superficie", indirizzo:"Rovereto (vari)" },
  { id:"PA01", servizio:"02", nome:"Park Manzoni", indirizzo:"Via Manzoni, Rovereto" },
  { id:"PA02", servizio:"02", nome:"Park Viale dei Colli", indirizzo:"Viale dei Colli, Rovereto" },
  { id:"PA03", servizio:"02", nome:"Park Brione", indirizzo:"Via Brione, Rovereto" },
  { id:"PA04", servizio:"02", nome:"Park Magazol", indirizzo:"Via Magazol, Rovereto" },
  { id:"PA05", servizio:"02", nome:"Park Brigata Acqui", indirizzo:"Via Brigata Acqui, Rovereto" },
  { id:"PA06", servizio:"02", nome:"Park Lizzana", indirizzo:"Lizzana, Rovereto" },
  { id:"PA07", servizio:"02", nome:"Park Municipio", indirizzo:"Piazza Podestà, Rovereto" },
  { id:"PA08", servizio:"02", nome:"Park Ospedale", indirizzo:"Via Ospedale, Rovereto" },
  { id:"PA09", servizio:"02", nome:"Park S. Maria", indirizzo:"Via S. Maria, Rovereto" },
  { id:"PA10", servizio:"02", nome:"Area Camper Quercia", indirizzo:"Quercia, Rovereto" },
  { id:"PA11", servizio:"02", nome:"Park Urban City", indirizzo:"Rovereto" },
  { id:"PA12", servizio:"02", nome:"Park Lizzana", indirizzo:"Lizzana, Rovereto" },
  // IMPIANTI SPORTIVI
  { id:"SP01", servizio:"03", nome:"Palazzetto dello Sport", indirizzo:"Via Piomarta, Rovereto" },
  { id:"SP03", servizio:"03", nome:"Palestra Don Milani", indirizzo:"Rovereto" },
  { id:"SP04", servizio:"03", nome:"Palestra di Marco", indirizzo:"Marco, Rovereto" },
  { id:"SP08", servizio:"03", nome:"Palestra SC Media Degasperi", indirizzo:"Rovereto" },
  { id:"SP09", servizio:"03", nome:"Palestra Elementari Filzi", indirizzo:"Rovereto" },
  { id:"SP10", servizio:"03", nome:"Palestra Halbherr", indirizzo:"Rovereto" },
  { id:"SP11", servizio:"03", nome:"Palestra Alighieri", indirizzo:"Rovereto" },
  { id:"SP12", servizio:"03", nome:"Palestra SC Media Orsi", indirizzo:"Rovereto" },
  { id:"SP13", servizio:"03", nome:"Palestra Regina Elena", indirizzo:"Rovereto" },
  { id:"SP15", servizio:"03", nome:"Palestra Veronesi", indirizzo:"Rovereto" },
  { id:"SP17", servizio:"03", nome:"ITCG Fontana", indirizzo:"Rovereto" },
  { id:"SP18", servizio:"03", nome:"Palestra Noriglio", indirizzo:"Noriglio, Rovereto" },
  { id:"SP19", servizio:"03", nome:"Palestra Fucine", indirizzo:"Fucine, Rovereto" },
  // CIMITERI
  { id:"CM01", servizio:"04", nome:"Cimitero S. Marco", indirizzo:"S. Marco, Rovereto" },
  { id:"CM02", servizio:"04", nome:"Cimitero S. Maria", indirizzo:"S. Maria, Rovereto" },
  { id:"CM03", servizio:"04", nome:"Cimitero Borgo Sacco", indirizzo:"Borgo Sacco, Rovereto" },
  { id:"CM04", servizio:"04", nome:"Cimitero Lizzana", indirizzo:"Lizzana, Rovereto" },
  { id:"CM05", servizio:"04", nome:"Cimitero Marco", indirizzo:"Marco, Rovereto" },
  { id:"CM06", servizio:"04", nome:"Cimitero Noriglio", indirizzo:"Noriglio, Rovereto" },
  // TEATRI E SALE
  { id:"TS01", servizio:"05", nome:"Cartiera", indirizzo:"Rovereto" },
  { id:"TS02", servizio:"05", nome:"Casa Fait - Noriglio", indirizzo:"Noriglio, Rovereto" },
  { id:"TS03", servizio:"05", nome:"Centro Civico Fucine", indirizzo:"Fucine, Rovereto" },
  { id:"TS04", servizio:"05", nome:"Centro Civico Lizzana", indirizzo:"Lizzana, Rovereto" },
  { id:"TS05", servizio:"05", nome:"Centro Civico Lizzanella", indirizzo:"Lizzanella, Rovereto" },
  { id:"TS06", servizio:"05", nome:"Centro Civico Lombardi", indirizzo:"Rovereto" },
  { id:"TS07", servizio:"05", nome:"Centro Civico Marco", indirizzo:"Marco, Rovereto" },
  { id:"TS08", servizio:"05", nome:"Centro Giovani - SmartLab", indirizzo:"Viale Trento, Rovereto" },
  { id:"TS09", servizio:"05", nome:"Chiesetta di San Nicolò", indirizzo:"Rovereto" },
  { id:"TS10", servizio:"05", nome:"Sala Centro Civico Brione", indirizzo:"Brione, Rovereto" },
  { id:"TS11", servizio:"05", nome:"Sala Livia Tomasi Salvetti", indirizzo:"Rovereto" },
  { id:"TS12", servizio:"05", nome:"Filarmonica (SR13)", indirizzo:"Rovereto" },
  { id:"TS13", servizio:"05", nome:"Sala Kennedy (SR16)", indirizzo:"Rovereto" },
  { id:"TS14", servizio:"05", nome:"Teatro Zandonai (ST03)", indirizzo:"Corso Bettini, Rovereto" },
  // SEDE SMR
  { id:"SD01", servizio:"06", nome:"Uffici Via Pasqui", indirizzo:"Via Pasqui, Rovereto" },
  // VIDEOSORVEGLIANZA
  { id:"VD01", servizio:"09", nome:"Sistema VDS Urbano", indirizzo:"Rovereto (vari punti)" },
];

// ── STORAGE HELPERS ──────────────────────────────────────────────────────
const KEYS = {
  sites: "smr-sites-v2",
  inspections: "smr-inspections-v2",
  equipment: "smr-equipment-v2",
};

async function loadData(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const r = localStorage.getItem(key);
    return r ? JSON.parse(r) : fallback;
  } catch { return fallback; }
}

async function saveData(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch(e) { console.error(e); }
}

// ── UTILITY ──────────────────────────────────────────────────────────────
const today = () => new Date().toISOString().split("T")[0];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ── COMPONENTS ───────────────────────────────────────────────────────────
const Btn = ({ children, onClick, variant = "primary", small, style }) => (
  <button onClick={onClick} style={{
    padding: small ? "6px 14px" : "10px 20px",
    borderRadius: 8, border: "none", cursor: "pointer",
    fontFamily: font, fontWeight: 600,
    fontSize: small ? 11 : 13,
    background: variant === "primary" ? T.accent : variant === "danger" ? T.red : T.elevated,
    color: variant === "ghost" ? T.textSec : "#fff",
    transition: "all 0.15s", ...style,
  }}>{children}</button>
);

const Card = ({ children, style }) => (
  <div style={{
    background: T.card, borderRadius: 14, padding: 20,
    border: `1px solid ${T.border}`, ...style,
  }}>{children}</div>
);

const Stat = ({ label, value, color, sub }) => (
  <Card style={{ textAlign: "center", padding: "16px 12px" }}>
    <div style={{ fontSize: 26, fontWeight: 800, color: color || T.text, fontFamily: font }}>{value}</div>
    <div style={{ fontSize: 10, color: T.textDim, marginTop: 3, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
    {sub && <div style={{ fontSize: 10, color: T.textSec, marginTop: 4 }}>{sub}</div>}
  </Card>
);

const Badge = ({ color, bg, children }) => (
  <span style={{
    display: "inline-flex", alignItems: "center", gap: 4,
    padding: "3px 10px", borderRadius: 6, fontSize: 10, fontWeight: 700,
    color, backgroundColor: bg, letterSpacing: 0.3,
  }}>{children}</span>
);

const Input = ({ label, ...props }) => (
  <div style={{ marginBottom: 12 }}>
    {label && <label style={{ fontSize: 11, color: T.textSec, display: "block", marginBottom: 4, fontWeight: 600 }}>{label}</label>}
    <input {...props} style={{
      width: "100%", padding: "9px 12px", borderRadius: 8,
      border: `1px solid ${T.borderLight}`, background: T.surface,
      color: T.text, fontFamily: font, fontSize: 13, outline: "none",
      boxSizing: "border-box", ...props.style,
    }} />
  </div>
);

const Select = ({ label, options, ...props }) => (
  <div style={{ marginBottom: 12 }}>
    {label && <label style={{ fontSize: 11, color: T.textSec, display: "block", marginBottom: 4, fontWeight: 600 }}>{label}</label>}
    <select {...props} style={{
      width: "100%", padding: "9px 12px", borderRadius: 8,
      border: `1px solid ${T.borderLight}`, background: T.surface,
      color: T.text, fontFamily: font, fontSize: 13, outline: "none",
      boxSizing: "border-box",
    }}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

const TextArea = ({ label, ...props }) => (
  <div style={{ marginBottom: 12 }}>
    {label && <label style={{ fontSize: 11, color: T.textSec, display: "block", marginBottom: 4, fontWeight: 600 }}>{label}</label>}
    <textarea {...props} style={{
      width: "100%", padding: "9px 12px", borderRadius: 8,
      border: `1px solid ${T.borderLight}`, background: T.surface,
      color: T.text, fontFamily: font, fontSize: 13, outline: "none",
      minHeight: 80, resize: "vertical", boxSizing: "border-box",
    }} />
  </div>
);

// ── TABS ──────────────────────────────────────────────────────────────────
const TABS = [
  { id: "overview", label: "Dashboard", icon: "📊" },
  { id: "scadenze", label: "Scadenzario", icon: "⏰" },
  { id: "vds", label: "VDS", icon: "📹" },
  { id: "sites", label: "Siti", icon: "🏗" },
  { id: "inspect", label: "Preventiva", icon: "📋" },
  { id: "correttiva", label: "Correttiva", icon: "🔧" },
  { id: "report", label: "Report", icon: "📈" },
  { id: "history", label: "Storico", icon: "📜" },
];

// ── SCADENZARIO IMPIANTI (da SharePoint DVR-sicurezza) ───────────────────
const SCADENZE_DEFAULT = [
  // ASCENSORI SEMESTRALE
  { id:"SC01", codice:"FA01", title:"F1 - ascensore - verifica semestrale", impianto:"F1 [montacarichi]", tipologia:"ASCENSORI SEMESTRALE manutentore", verificatore:"Schindler", frequenza:"0,5", ultimoControllo:"2025-11-27", scadenza:"2026-05-28", note:"" },
  { id:"SC02", codice:"FA02", title:"F2 - ascensore - verifica semestrale", impianto:"F2 [montacarichi]", tipologia:"ASCENSORI SEMESTRALE manutentore", verificatore:"Neulift", frequenza:"0,5", ultimoControllo:"2025-08-12", scadenza:"2026-02-10", note:"" },
  { id:"SC03", codice:"FA03", title:"F3 - ascensore - verifica semestrale", impianto:"F3 [montacarichi]", tipologia:"ASCENSORI SEMESTRALE manutentore", verificatore:"Neulift", frequenza:"0,5", ultimoControllo:"2025-08-12", scadenza:"2026-02-10", note:"" },
  { id:"SC04", codice:"FA05", title:"F5 - ascensore - verifica semestrale", impianto:"F5 [montacarichi]", tipologia:"ASCENSORI SEMESTRALE manutentore", verificatore:"Neulift", frequenza:"0,5", ultimoControllo:"2025-08-12", scadenza:"2026-02-10", note:"" },
  { id:"SC05", codice:"PA01", title:"Park Manzoni - ascensore - verifica semestrale", impianto:"Park Manzoni", tipologia:"ASCENSORI SEMESTRALE manutentore", verificatore:"Neulift", frequenza:"0,5", ultimoControllo:"2025-08-18", scadenza:"2026-02-16", note:"" },
  { id:"SC06", codice:"PA02", title:"Park Colli - ascensore - verifica semestrale", impianto:"Park Colli", tipologia:"ASCENSORI SEMESTRALE manutentore", verificatore:"Neulift", frequenza:"0,5", ultimoControllo:"2025-08-12", scadenza:"2026-02-10", note:"" },
  { id:"SC07", codice:"PA03", title:"Park Brione - ascensore - verifica semestrale", impianto:"Park Brione", tipologia:"ASCENSORI SEMESTRALE manutentore", verificatore:"Neulift", frequenza:"0,5", ultimoControllo:"2025-12-01", scadenza:"2026-06-01", note:"" },
  { id:"SC08", codice:"PA06", title:"Park Lizzana - ascensore - verifica semestrale", impianto:"Park Lizzana", tipologia:"ASCENSORI SEMESTRALE manutentore", verificatore:"Otis", frequenza:"0,5", ultimoControllo:"2025-09-24", scadenza:"2026-03-25", note:"" },
  { id:"SC09", codice:"PA07", title:"Park Municipio - ascensore - verifica semestrale", impianto:"Park Municipio", tipologia:"ASCENSORI SEMESTRALE manutentore", verificatore:"Otis", frequenza:"0,5", ultimoControllo:"2025-07-23", scadenza:"2026-01-21", note:"in programma" },
  { id:"SC10", codice:"CM01", title:"Cimitero S. Marco - ascensore - verifica semestrale", impianto:"Cimitero S. Marco", tipologia:"ASCENSORI SEMESTRALE manutentore", verificatore:"Schindler", frequenza:"0,5", ultimoControllo:"2025-07-14", scadenza:"2026-01-12", note:"" },
  // ASCENSORI BIENNALE
  { id:"SC11", codice:"FA01", title:"F1 - ascensore - verifica biennale", impianto:"F1 [montacarichi]", tipologia:"ASCENSORI VERIFICA BIENNALE ente certificatore", verificatore:"IMQ", frequenza:"2", ultimoControllo:"2024-06-18", scadenza:"2026-06-18", note:"" },
  { id:"SC12", codice:"FA02", title:"F2 - ascensore - verifica biennale", impianto:"F2 [montacarichi]", tipologia:"ASCENSORI VERIFICA BIENNALE ente certificatore", verificatore:"TUV", frequenza:"2", ultimoControllo:"2024-07-15", scadenza:"2026-07-15", note:"" },
  { id:"SC13", codice:"FA03", title:"F3 - ascensore - verifica biennale", impianto:"F3 [montacarichi]", tipologia:"ASCENSORI VERIFICA BIENNALE ente certificatore", verificatore:"TUV", frequenza:"2", ultimoControllo:"2024-07-17", scadenza:"2026-07-17", note:"" },
  { id:"SC14", codice:"FA05", title:"F5 - ascensore - verifica biennale", impianto:"F5 [montacarichi]", tipologia:"ASCENSORI VERIFICA BIENNALE ente certificatore", verificatore:"TUV", frequenza:"2", ultimoControllo:"2024-10-07", scadenza:"2026-10-07", note:"" },
  { id:"SC15", codice:"PA01", title:"Park Manzoni - ascensore - verifica biennale", impianto:"Park Manzoni", tipologia:"ASCENSORI VERIFICA BIENNALE ente certificatore", verificatore:"IMQ", frequenza:"2", ultimoControllo:"2024-11-08", scadenza:"2026-11-08", note:"" },
  { id:"SC16", codice:"PA02", title:"Park Colli - ascensore - verifica biennale", impianto:"Park Colli", tipologia:"ASCENSORI VERIFICA BIENNALE ente certificatore", verificatore:"IES", frequenza:"2", ultimoControllo:"2025-05-22", scadenza:"2027-05-22", note:"" },
  { id:"SC17", codice:"PA03", title:"Park Brione - ascensore - verifica biennale", impianto:"Park Brione", tipologia:"ASCENSORI VERIFICA BIENNALE ente certificatore", verificatore:"Eurofins", frequenza:"2", ultimoControllo:"2025-05-07", scadenza:"2027-05-07", note:"" },
  { id:"SC18", codice:"PA06", title:"Park Lizzana - ascensore - verifica biennale", impianto:"Park Lizzana", tipologia:"ASCENSORI VERIFICA BIENNALE ente certificatore", verificatore:"Eurofins", frequenza:"2", ultimoControllo:"2025-05-06", scadenza:"2027-05-06", note:"" },
  { id:"SC19", codice:"PA07", title:"Park Municipio - ascensore - verifica biennale", impianto:"Park Municipio", tipologia:"ASCENSORI VERIFICA BIENNALE ente certificatore", verificatore:"Eurofins", frequenza:"2", ultimoControllo:"2025-05-06", scadenza:"2027-05-06", note:"" },
  // CPI
  { id:"SC20", codice:"PA01", title:"CPI - P1 - Park Manzoni", impianto:"Park Manzoni", tipologia:"CPI", verificatore:"VVF", frequenza:"5", ultimoControllo:"2022-02-07", scadenza:"2027-02-07", note:"" },
  { id:"SC21", codice:"PA02", title:"CPI - P2 - Park Colli", impianto:"Park Colli", tipologia:"CPI", verificatore:"", frequenza:"5", ultimoControllo:"2021-09-01", scadenza:"2026-09-01", note:"" },
  { id:"SC22", codice:"PA03", title:"CPI - P3 - Park Brione", impianto:"Park Brione", tipologia:"CPI", verificatore:"", frequenza:"5", ultimoControllo:"2022-02-07", scadenza:"2027-02-07", note:"" },
  { id:"SC23", codice:"PA04", title:"CPI - P4 - Park Magazol", impianto:"Park Magazol", tipologia:"CPI", verificatore:"", frequenza:"5", ultimoControllo:"2021-08-21", scadenza:"2026-08-21", note:"" },
  { id:"SC24", codice:"PA05", title:"CPI - P5 - Park B. Acqui", impianto:"Park B. Acqui", tipologia:"CPI", verificatore:"", frequenza:"5", ultimoControllo:"2021-09-29", scadenza:"2026-09-29", note:"" },
  { id:"SC25", codice:"PA06", title:"CPI - P6 - Park Lizzana", impianto:"Park Lizzana", tipologia:"CPI", verificatore:"", frequenza:"5", ultimoControllo:"2021-08-21", scadenza:"2026-08-21", note:"" },
  { id:"SC26", codice:"PA07", title:"CPI - P7 - Park Municipio", impianto:"Park Municipio", tipologia:"CPI", verificatore:"", frequenza:"5", ultimoControllo:"2022-02-07", scadenza:"2027-02-07", note:"" },
  { id:"SC27", codice:"PA08", title:"CPI - P8 - Park Ospedale", impianto:"Park Ospedale", tipologia:"CPI", verificatore:"", frequenza:"5", ultimoControllo:"2022-02-07", scadenza:"2027-02-07", note:"" },
  { id:"SC28", codice:"PA10", title:"CPI - P10 - Park U.City", impianto:"Park U.City", tipologia:"CPI", verificatore:"", frequenza:"5", ultimoControllo:"2021-08-29", scadenza:"2026-08-29", note:"" },
  { id:"SC29", codice:"PA11", title:"CPI - P11 - Park S. Maria", impianto:"Park S. Maria", tipologia:"CPI", verificatore:"", frequenza:"5", ultimoControllo:"2022-03-15", scadenza:"2027-03-15", note:"" },
  { id:"SC30", codice:"SP01", title:"CPI - Palazzetto dello Sport", impianto:"Palazzetto", tipologia:"CPI", verificatore:"", frequenza:"5", ultimoControllo:"2022-10-25", scadenza:"2027-10-25", note:"" },
  { id:"SC31", codice:"SP", title:"CPI - Palestra Veronesi", impianto:"Palestra Veronesi", tipologia:"CPI", verificatore:"", frequenza:"", ultimoControllo:"", scadenza:"2016-11-23", note:"SCADUTO - da verificare" },
  { id:"SC32", codice:"TE", title:"CPI - Teatro Zandonai", impianto:"Teatro Zandonai", tipologia:"CPI", verificatore:"", frequenza:"5", ultimoControllo:"2024-12-13", scadenza:"2029-12-13", note:"" },
  // VERIFICHE MESSA A TERRA
  { id:"SC33", codice:"FA01", title:"F1 - Verifica messa a terra", impianto:"Farmacia Via Paoli", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2021-09-23", scadenza:"2026-09-22", note:"" },
  { id:"SC34", codice:"FA02", title:"F2 - Verifica messa a terra", impianto:"Farmacia Via Benacense", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2021-09-23", scadenza:"2026-09-22", note:"" },
  { id:"SC35", codice:"FA03", title:"F3 - Verifica messa a terra", impianto:"Farmacia Viale Trento", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2021-09-23", scadenza:"2026-09-22", note:"" },
  { id:"SC36", codice:"FA04", title:"F4 - Verifica messa a terra", impianto:"Farmacia Isera", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2021-09-20", scadenza:"2026-09-18", note:"" },
  { id:"SC37", codice:"FA05", title:"F5 - Verifica messa a terra", impianto:"Farmacia Via del Garda", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2021-09-20", scadenza:"2026-09-18", note:"" },
  { id:"SC38", codice:"PA01", title:"Park Manzoni - Verifica messa a terra", impianto:"Park Manzoni", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2021-09-21", scadenza:"2026-09-19", note:"" },
  { id:"SC39", codice:"PA02", title:"Park Colli - Verifica messa a terra", impianto:"Park Colli", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2021-09-21", scadenza:"2026-09-20", note:"" },
  { id:"SC40", codice:"PA03", title:"Park Brione - Verifica messa a terra", impianto:"Park Brione", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2021-09-21", scadenza:"2026-09-20", note:"" },
  { id:"SC41", codice:"PA08", title:"Park Ospedale - Verifica messa a terra", impianto:"Park Ospedale", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2016-12-31", scadenza:"2021-12-31", note:"SCADUTO" },
  { id:"SC42", codice:"CM01", title:"Cimitero S. Marco - Verifica messa a terra", impianto:"Cimitero S. Marco", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2021-04-28", scadenza:"2026-04-27", note:"" },
  { id:"SC43", codice:"CM02", title:"Cimitero S. Maria - Verifica messa a terra", impianto:"Cimitero S. Maria", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2021-09-23", scadenza:"2026-09-22", note:"" },
  { id:"SC44", codice:"CM03", title:"Cimitero Borgo Sacco - Verifica messa a terra", impianto:"Cimitero Borgo Sacco", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2021-09-23", scadenza:"2026-09-22", note:"" },
  { id:"SC45", codice:"CM04", title:"Cimitero Lizzana - Verifica messa a terra", impianto:"Cimitero Lizzana", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2021-09-23", scadenza:"2026-09-22", note:"" },
  { id:"SC46", codice:"CM05", title:"Cimitero Marco - Verifica messa a terra", impianto:"Cimitero Marco", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2021-09-23", scadenza:"2026-09-22", note:"" },
  { id:"SC47", codice:"CM06", title:"Cimitero Noriglio - Verifica messa a terra", impianto:"Cimitero Noriglio", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2021-09-23", scadenza:"2026-09-22", note:"" },
  { id:"SC48", codice:"U100", title:"Uff. Via Pasqui - Verifica messa a terra", impianto:"Uff. Via Pasqui", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2021-09-20", scadenza:"2026-09-19", note:"" },
  { id:"SC49", codice:"MA02", title:"Appartamenti Via Venezia - Verifica messa a terra", impianto:"Appartamenti Via Venezia", tipologia:"VERIFICHE MESSE A TERRA", verificatore:"Eurofins", frequenza:"5", ultimoControllo:"2024-03-30", scadenza:"2029-03-29", note:"" },
  // VERIFICA LINEA VITA
  { id:"SC50", codice:"SP01", title:"Palazzetto - Verifica Linea Vita", impianto:"Palazzetto", tipologia:"Verifica Linea Vita", verificatore:"Wegher", frequenza:"1", ultimoControllo:"2025-05-20", scadenza:"2026-05-20", note:"" },
  { id:"SC51", codice:"PA01", title:"Park Manzoni - Verifica Linea Vita", impianto:"Park Manzoni", tipologia:"Verifica Linea Vita", verificatore:"Wegher", frequenza:"1", ultimoControllo:"2025-05-20", scadenza:"2026-05-20", note:"" },
  { id:"SC52", codice:"PA02", title:"Park Colli - Verifica Linea Vita", impianto:"Park Colli", tipologia:"Verifica Linea Vita", verificatore:"Wegher", frequenza:"1", ultimoControllo:"2025-05-20", scadenza:"2026-05-20", note:"" },
  { id:"SC53", codice:"PA03", title:"Park Brione - Verifica Linea Vita", impianto:"Park Brione", tipologia:"Verifica Linea Vita", verificatore:"Wegher", frequenza:"1", ultimoControllo:"2025-05-20", scadenza:"2026-05-20", note:"" },
  // VERIFICA CELLA FRIGORIFERA
  { id:"SC54", codice:"FA01", title:"F1 - Verifica Cella Frigorifera", impianto:"Farmacia Via Paoli", tipologia:"Verifica Cella Frigorifera", verificatore:"Frigocap", frequenza:"6", ultimoControllo:"2024-01-31", scadenza:"2030-01-31", note:"" },
  { id:"SC55", codice:"FA03", title:"F3 - Verifica Cella Frigorifera", impianto:"Farmacia Viale Trento", tipologia:"Verifica Cella Frigorifera", verificatore:"Frigocap", frequenza:"6", ultimoControllo:"2024-01-31", scadenza:"2030-01-31", note:"" },
];

// ══════════════════════════════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════════════════════════════
export default function App() {
  const [tab, setTab] = useState("overview");
  const [sites, setSites] = useState(SITI_DEFAULT);
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterServizio, setFilterServizio] = useState("all");
  const [toast, setToast] = useState(null);

  // Load persistent data
  useEffect(() => {
    (async () => {
      const s = await loadData(KEYS.sites, SITI_DEFAULT);
      const i = await loadData(KEYS.inspections, []);
      setSites(s);
      setInspections(i);
      setLoading(false);
    })();
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const addInspection = async (insp) => {
    const next = [insp, ...inspections];
    setInspections(next);
    await saveData(KEYS.inspections, next);
    showToast("✓ Controllo registrato");
  };

  const filteredSites = useMemo(() =>
    filterServizio === "all" ? sites : sites.filter(s => s.servizio === filterServizio),
    [sites, filterServizio]
  );

  if (loading) return (
    <div style={{ background: T.bg, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font }}>
      <div style={{ color: T.accent, fontSize: 16 }}>Caricamento dati SMR...</div>
    </div>
  );

  return (
    <div style={{ fontFamily: font, background: T.bg, color: T.text, minHeight: "100vh" }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />

      {/* HEADER */}
      <header style={{
        background: `linear-gradient(135deg, ${T.navy} 0%, ${T.surface} 100%)`,
        padding: "16px 20px 0", borderBottom: `1px solid ${T.border}`,
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: 3, color: T.accent, textTransform: "uppercase" }}>
              SMR · Società Multiservizi Rovereto
            </div>
            <h1 style={{ fontSize: 18, fontWeight: 800, margin: "4px 0 0", color: T.text }}>
              Gestione Impianti e Manutenzione
            </h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <select value={filterServizio} onChange={e => setFilterServizio(e.target.value)} style={{
              background: T.elevated, color: T.text, border: `1px solid ${T.borderLight}`,
              borderRadius: 8, padding: "7px 12px", fontSize: 11, fontWeight: 600, fontFamily: font, cursor: "pointer",
            }}>
              <option value="all">Tutti i servizi</option>
              {SERVIZI.map(s => <option key={s.cod} value={s.cod}>{s.icon} {s.nome}</option>)}
            </select>
          </div>
        </div>
        {/* Tab bar */}
        <div style={{ display: "flex", gap: 2, overflowX: "auto" }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: "10px 18px", borderRadius: "8px 8px 0 0", border: "none", cursor: "pointer",
              fontSize: 12, fontWeight: 600, fontFamily: font, whiteSpace: "nowrap",
              background: tab === t.id ? T.bg : "transparent",
              color: tab === t.id ? T.accent : T.textDim,
              borderBottom: tab === t.id ? `2px solid ${T.accent}` : "2px solid transparent",
            }}>{t.icon} {t.label}</button>
          ))}
        </div>
      </header>

      {/* CONTENT */}
      <main style={{ padding: "20px", maxWidth: 1280, margin: "0 auto" }}>
        {tab === "overview" && <OverviewTab sites={filteredSites} inspections={inspections} allSites={sites} />}
        {tab === "scadenze" && <ScadenzeTab />}
        {tab === "vds" && <VdsTab />}
        {tab === "sites" && <SitesTab sites={filteredSites} />}
        {tab === "inspect" && <InspectTab sites={sites} onSubmit={addInspection} />}
        {tab === "correttiva" && <CorrettivaTab sites={sites} onSubmit={addInspection} />}
        {tab === "report" && <ReportTab inspections={inspections} sites={sites} />}
        {tab === "history" && <HistoryTab inspections={inspections} sites={sites} />}
      </main>

      {/* TOAST */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
          background: T.green, color: "#fff", padding: "10px 24px", borderRadius: 10,
          fontWeight: 700, fontSize: 13, boxShadow: "0 8px 32px rgba(0,196,140,0.3)",
          zIndex: 999, animation: "fadeIn 0.2s",
        }}>{toast}</div>
      )}

      {/* FOOTER */}
      <footer style={{
        textAlign: "center", padding: "16px", fontSize: 10, color: T.textDim,
        borderTop: `1px solid ${T.border}`,
      }}>
        SMR Rovereto · Building Systems Manager v2.0 · {today()}
      </footer>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// TAB: OVERVIEW
// ══════════════════════════════════════════════════════════════════════════
function OverviewTab({ sites, inspections, allSites }) {
  const totalSites = sites.length;
  const totalInsp = inspections.length;
  const anomalies = inspections.filter(i => i.esito === "anomalia" || i.esito === "negativo");
  const openAnomalies = anomalies.filter(i => !i.risolto);
  const last30 = inspections.filter(i => {
    const d = new Date(i.data);
    const ago = new Date(); ago.setDate(ago.getDate() - 30);
    return d >= ago;
  });

  // Group inspections by servizio
  const byServizio = {};
  SERVIZI.forEach(s => { byServizio[s.cod] = { ...s, total: 0, anomalie: 0, ok: 0 }; });
  inspections.forEach(i => {
    const site = allSites.find(s => s.id === i.sito);
    if (site && byServizio[site.servizio]) {
      byServizio[site.servizio].total++;
      if (i.esito === "anomalia" || i.esito === "negativo") byServizio[site.servizio].anomalie++;
      else byServizio[site.servizio].ok++;
    }
  });

  // Group by category
  const byCat = {};
  CATEGORIE_IMPIANTI.forEach(c => { byCat[c.cod] = { ...c, total: 0, anomalie: 0 }; });
  inspections.forEach(i => {
    if (byCat[i.categoria]) {
      byCat[i.categoria].total++;
      if (i.esito === "anomalia" || i.esito === "negativo") byCat[i.categoria].anomalie++;
    }
  });

  return (
    <div>
      {/* KPI Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 12, marginBottom: 20 }}>
        <Stat label="Siti gestiti" value={totalSites} color={T.accent} />
        <Stat label="Controlli totali" value={totalInsp} color={T.text} />
        <Stat label="Ultimi 30 giorni" value={last30.length} color={T.green} />
        <Stat label="Anomalie aperte" value={openAnomalies.length} color={openAnomalies.length > 0 ? T.red : T.green} />
      </div>

      {/* Semaforo per servizio */}
      <Card style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8 }}>
          🚦 Stato per Servizio
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
          {SERVIZI.map(s => {
            const data = byServizio[s.cod];
            const siteCount = allSites.filter(st => st.servizio === s.cod).length;
            const color = data.anomalie > 0 ? T.yellow : data.total > 0 ? T.green : T.textDim;
            const bg = data.anomalie > 0 ? T.yellowDim : data.total > 0 ? T.greenDim : "rgba(255,255,255,0.02)";
            return (
              <div key={s.cod} style={{
                padding: "12px 14px", borderRadius: 10, background: bg,
                border: `1px solid ${color}22`, display: "flex", alignItems: "center", gap: 10,
              }}>
                <span style={{ fontSize: 22 }}>{s.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: T.text }}>{s.nome}</div>
                  <div style={{ fontSize: 10, color: T.textSec }}>{siteCount} siti · {data.total} controlli</div>
                </div>
                <div style={{
                  width: 10, height: 10, borderRadius: "50%", background: color,
                  boxShadow: data.anomalie > 0 ? `0 0 8px ${T.yellow}` : "none",
                }} />
              </div>
            );
          })}
        </div>
      </Card>

      {/* Categorie impianti - top anomalie */}
      <Card style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8 }}>
          📊 Controlli per Categoria Impianto
        </h3>
        {inspections.length === 0 ? (
          <div style={{ padding: 20, textAlign: "center", color: T.textDim, fontSize: 13 }}>
            Nessun controllo registrato. Vai alla tab "Controllo" per inserire il primo rapportino.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 8 }}>
            {Object.values(byCat).filter(c => c.total > 0).sort((a,b) => b.anomalie - a.anomalie).map(c => (
              <div key={c.cod} style={{
                padding: "10px 12px", borderRadius: 8, background: T.surface,
                border: `1px solid ${T.border}`,
              }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: T.text }}>{c.icon} {c.nome}</div>
                <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
                  <span style={{ fontSize: 10, color: T.green }}>✓ {c.total - c.anomalie}</span>
                  {c.anomalie > 0 && <span style={{ fontSize: 10, color: T.red }}>⚠ {c.anomalie}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Ultimi controlli */}
      <Card>
        <h3 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 14px" }}>📋 Ultimi controlli registrati</h3>
        {inspections.length === 0 ? (
          <div style={{ padding: 20, textAlign: "center", color: T.textDim, fontSize: 13 }}>
            Nessun controllo registrato ancora.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            {inspections.slice(0, 8).map(i => {
              const site = allSites.find(s => s.id === i.sito);
              const cat = CATEGORIE_IMPIANTI.find(c => c.cod === i.categoria);
              const esitoColor = i.esito === "ok" || i.esito === "positivo" ? T.green : i.esito === "anomalia" || i.esito === "negativo" ? T.red : T.yellow;
              const esitoBg = i.esito === "ok" || i.esito === "positivo" ? T.greenDim : i.esito === "anomalia" || i.esito === "negativo" ? T.redDim : T.yellowDim;
              return (
                <div key={i.id} style={{
                  padding: "10px 14px", borderBottom: `1px solid ${T.border}`,
                  display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
                }}>
                  <div style={{ fontSize: 11, color: T.textDim, minWidth: 75 }}>{i.data}</div>
                  <div style={{ flex: 1, minWidth: 150 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: T.text }}>{site?.nome || i.sito}</div>
                    <div style={{ fontSize: 10, color: T.textSec }}>{cat?.icon} {cat?.nome} · {i.tipo === "preventivo" ? "Preventivo" : "Correttivo"}</div>
                  </div>
                  <Badge color={esitoColor} bg={esitoBg}>{i.esito.toUpperCase()}</Badge>
                  {i.fornitore && <span style={{ fontSize: 10, color: T.textDim }}>{i.fornitore}</span>}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// TAB: SITI
// ══════════════════════════════════════════════════════════════════════════
function SitesTab({ sites }) {
  const grouped = {};
  SERVIZI.forEach(s => { grouped[s.cod] = { ...s, sites: [] }; });
  sites.forEach(s => { if (grouped[s.servizio]) grouped[s.servizio].sites.push(s); });

  return (
    <div>
      {Object.values(grouped).filter(g => g.sites.length > 0).map(g => (
        <Card key={g.cod} style={{ marginBottom: 16 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 12px", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 20 }}>{g.icon}</span> {g.nome}
            <Badge color={T.accent} bg={T.accentDim}>{g.sites.length} siti</Badge>
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 8 }}>
            {g.sites.map(s => (
              <div key={s.id} style={{
                padding: "10px 14px", borderRadius: 8, background: T.surface,
                border: `1px solid ${T.border}`,
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: T.text }}>{s.nome}</span>
                  <span style={{ fontSize: 9, color: T.textDim, fontWeight: 600 }}>{s.id}</span>
                </div>
                <div style={{ fontSize: 10, color: T.textSec, marginTop: 3 }}>{s.indirizzo}</div>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// SHARED: Multi-file PDF analyzer
// ══════════════════════════════════════════════════════════════════════════
function useMultiUpload(sites, tipoManutenzione, onSubmitOne) {
  const [files, setFiles] = useState([]); // {file, name, status, extracted, error}
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);

  const SITE_LIST = sites.map(s => `${s.id}: ${s.nome}`).join(", ");
  const CAT_LIST = CATEGORIE_IMPIANTI.map(c => `${c.cod}: ${c.nome}`).join(", ");

  const promptPreventiva = (SL, CL) => `Analizza questo rapportino di manutenzione e restituisci SOLO un JSON valido (niente markdown, niente backtick) con questa struttura:
{"sito":"codice sito tra: ${SL}","sitoNome":"nome del sito","categoria":"codice categoria tra: ${CL}","tipo":"preventivo","fornitore":"ditta","tecnico":"nome tecnico","data":"YYYY-MM-DD","esito":"ok oppure anomalia oppure negativo","anomalie":["lista anomalie"],"dettagli":{"componentiTestati":0,"componentiOk":0,"componentiKo":0,"tipoControllo":"tipo"},"noteGenerali":"note"}
Se non riesci a identificare un campo, usa "". Rispondi SOLO con il JSON.`;

  const promptCorrettiva = (SL, CL) => `Analizza questo rapportino di MANUTENZIONE CORRETTIVA e restituisci SOLO un JSON valido (niente markdown, niente backtick):
{"sito":"codice sito tra: ${SL}","sitoNome":"nome del sito","categoria":"codice categoria tra: ${CL}","tipo":"correttivo","fornitore":"ditta","tecnico":"tecnico","data":"YYYY-MM-DD","esito":"ok oppure parziale oppure in_attesa","descrizioneGuasto":"problema","interventoEseguito":"soluzione","materialiUsati":["lista"],"tempoIntervento":"durata","urgenza":"emergenza/urgente/routine","costoStimato":"","raccomandazioni":"suggerimenti","noteGenerali":"note"}
Rispondi SOLO con il JSON.`;

  const analyzeOne = async (fileObj, idx) => {
    setFiles(prev => prev.map((f, i) => i === idx ? { ...f, status: "analyzing" } : f));
    try {
      const base64 = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result.split(",")[1]);
        r.onerror = () => rej(new Error("Read error"));
        r.readAsDataURL(fileObj.file);
      });
      const mt = fileObj.file.type === "application/pdf" ? "application/pdf" : fileObj.file.type.startsWith("image/") ? fileObj.file.type : "application/pdf";
      const cb = mt === "application/pdf"
        ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: base64 } }
        : { type: "image", source: { type: "base64", media_type: mt, data: base64 } };
      const prompt = tipoManutenzione === "preventivo" ? promptPreventiva(SITE_LIST, CAT_LIST) : promptCorrettiva(SITE_LIST, CAT_LIST);
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, messages: [{ role: "user", content: [cb, { type: "text", text: prompt }] }] })
      });
      const data = await resp.json();
      const text = data.content?.map(b => b.type === "text" ? b.text : "").join("") || "";
      const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
      setFiles(prev => prev.map((f, i) => i === idx ? { ...f, status: "done", extracted: parsed } : f));
    } catch (err) {
      setFiles(prev => prev.map((f, i) => i === idx ? { ...f, status: "error", error: "Errore analisi" } : f));
    }
  };

  const addFiles = (newFiles) => {
    const arr = Array.from(newFiles).map(f => ({ file: f, name: f.name, status: "pending", extracted: null, error: null }));
    setFiles(prev => [...prev, ...arr]);
  };

  const analyzeAll = async () => {
    const pending = files.map((f, i) => ({ f, i })).filter(x => x.f.status === "pending");
    for (const { f, i } of pending) {
      await analyzeOne(f, i);
    }
  };

  const confirmOne = (idx) => {
    const f = files[idx];
    if (!f?.extracted) return;
    const e = f.extracted;
    const notes = tipoManutenzione === "preventivo"
      ? [e.noteGenerali || "", ...(e.anomalie || []).map(a => `⚠ ${a}`)].filter(Boolean).join("\n")
      : [e.descrizioneGuasto ? `GUASTO: ${e.descrizioneGuasto}` : "", e.interventoEseguito ? `INTERVENTO: ${e.interventoEseguito}` : "", e.raccomandazioni ? `RACCOMANDAZIONI: ${e.raccomandazioni}` : "", e.noteGenerali || ""].filter(Boolean).join("\n");
    onSubmitOne({
      id: uid(), sito: e.sito || "", categoria: e.categoria || "",
      tipo: tipoManutenzione, fornitore: e.fornitore || "", tecnico: e.tecnico || "",
      data: e.data || today(), esito: e.esito || "ok", note: notes,
      tipoRapportino: `${tipoManutenzione}-pdf`, dettagli: e, fileName: f.name,
    });
    setFiles(prev => prev.map((x, i) => i === idx ? { ...x, status: "saved" } : x));
  };

  const confirmAll = () => {
    files.forEach((f, i) => { if (f.status === "done") confirmOne(i); });
  };

  const removeFile = (idx) => setFiles(prev => prev.filter((_, i) => i !== idx));
  const reset = () => { setFiles([]); if (fileRef.current) fileRef.current.value = ""; };

  return { files, dragOver, setDragOver, fileRef, addFiles, analyzeAll, confirmOne, confirmAll, removeFile, reset };
}

// ══════════════════════════════════════════════════════════════════════════
// TAB: PREVENTIVA (Upload multiplo PDF)
// ══════════════════════════════════════════════════════════════════════════
function InspectTab({ sites, onSubmit }) {
  const up = useMultiUpload(sites, "preventivo", onSubmit);
  return <UploadTabUI up={up} title="📋 Importa Rapportini Preventiva" subtitle="Carica uno o più PDF di manutenzione preventiva" color={T.accent} icon="📋" />;
}

// ══════════════════════════════════════════════════════════════════════════
// TAB: CORRETTIVA (Upload multiplo PDF)
// ══════════════════════════════════════════════════════════════════════════
function CorrettivaTab({ sites, onSubmit }) {
  const up = useMultiUpload(sites, "correttivo", onSubmit);
  return <UploadTabUI up={up} title="🔧 Importa Rapportini Correttiva" subtitle="Carica uno o più rapportini di intervento correttivo" color={T.orange} icon="🔧" />;
}

// ══════════════════════════════════════════════════════════════════════════
// SHARED UI: Multi-file upload interface
// ══════════════════════════════════════════════════════════════════════════
function UploadTabUI({ up, title, subtitle, color, icon }) {
  const { files, dragOver, setDragOver, fileRef, addFiles, analyzeAll, confirmOne, confirmAll, removeFile, reset } = up;

  const pending = files.filter(f => f.status === "pending").length;
  const analyzing = files.filter(f => f.status === "analyzing").length;
  const done = files.filter(f => f.status === "done").length;
  const saved = files.filter(f => f.status === "saved").length;
  const errors = files.filter(f => f.status === "error").length;

  return (
    <div style={{ maxWidth: 860 }}>
      {/* Drop zone */}
      <Card style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 4px" }}>{title}</h3>
        <p style={{ fontSize: 11, color: T.textSec, margin: "0 0 16px" }}>{subtitle}</p>
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
          onClick={() => fileRef.current?.click()}
          style={{
            border: `2px dashed ${dragOver ? color : T.borderLight}`, borderRadius: 14,
            padding: "40px 30px", textAlign: "center", cursor: "pointer",
            background: dragOver ? `${color}11` : T.surface, transition: "all 0.2s",
          }}
        >
          <div style={{ fontSize: 36, marginBottom: 8 }}>{icon}</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: T.text }}>
            Trascina qui i PDF {files.length > 0 ? "(aggiungi altri)" : ""}
          </div>
          <div style={{ fontSize: 11, color: T.textSec, marginTop: 4 }}>
            PDF, JPG, PNG · puoi selezionare più file insieme
          </div>
          <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" multiple style={{ display: "none" }}
            onChange={e => { addFiles(e.target.files); e.target.value = ""; }} />
        </div>
      </Card>

      {/* File list */}
      {files.length > 0 && (
        <Card style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, margin: 0 }}>
              {files.length} file · {saved} salvati {done > 0 && ` · ${done} da confermare`} {analyzing > 0 && ` · ${analyzing} in analisi`}
            </h3>
            <div style={{ display: "flex", gap: 8 }}>
              {pending > 0 && <Btn small onClick={analyzeAll}>🔍 Analizza {pending > 1 ? `tutti (${pending})` : ""}</Btn>}
              {done > 0 && <Btn small onClick={confirmAll} style={{ background: T.green }}>✅ Salva tutti ({done})</Btn>}
              <Btn small variant="ghost" onClick={reset}>🗑 Svuota</Btn>
            </div>
          </div>

          {files.map((f, idx) => {
            const statusConfig = {
              pending: { label: "In coda", color: T.textDim, bg: T.surface },
              analyzing: { label: "Analisi...", color: T.accent, bg: T.accentDim },
              done: { label: "Estratto ✓", color: T.green, bg: T.greenDim },
              saved: { label: "Salvato ✓", color: T.green, bg: T.greenDim },
              error: { label: "Errore", color: T.red, bg: T.redDim },
            }[f.status];

            return (
              <div key={idx} style={{
                padding: "10px 14px", borderBottom: `1px solid ${T.border}`,
                borderLeft: `3px solid ${statusConfig.color}`,
                opacity: f.status === "saved" ? 0.5 : 1,
              }}>
                {/* File header */}
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 16 }}>📄</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: T.text }}>{f.name}</div>
                    {f.extracted?.sitoNome && (
                      <div style={{ fontSize: 10, color: T.textSec, marginTop: 2 }}>
                        {f.extracted.sitoNome} · {CATEGORIE_IMPIANTI.find(c => c.cod === f.extracted?.categoria)?.nome || ""} · {f.extracted.data}
                      </div>
                    )}
                  </div>
                  <Badge color={statusConfig.color} bg={statusConfig.bg}>{statusConfig.label}</Badge>
                  {f.status === "done" && (
                    <Btn small onClick={() => confirmOne(idx)} style={{ background: T.green }}>✅ Salva</Btn>
                  )}
                  {f.status !== "saved" && f.status !== "analyzing" && (
                    <button onClick={() => removeFile(idx)} style={{
                      background: "none", border: "none", color: T.textDim, cursor: "pointer", fontSize: 14, padding: 4,
                    }}>✕</button>
                  )}
                </div>

                {/* Extracted details preview */}
                {f.status === "done" && f.extracted && (
                  <div style={{ marginTop: 8, padding: "8px 12px", borderRadius: 8, background: T.surface, fontSize: 11 }}>
                    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                      <span style={{ color: T.textDim }}>Esito: <strong style={{ color: f.extracted.esito === "ok" ? T.green : T.red }}>{f.extracted.esito?.toUpperCase()}</strong></span>
                      {f.extracted.fornitore && <span style={{ color: T.textDim }}>Fornitore: <strong style={{ color: T.text }}>{f.extracted.fornitore}</strong></span>}
                      {f.extracted.dettagli?.componentiKo > 0 && <span style={{ color: T.red }}>⚠ {f.extracted.dettagli.componentiKo} anomalie</span>}
                      {f.extracted.descrizioneGuasto && <span style={{ color: T.red }}>🔴 {f.extracted.descrizioneGuasto}</span>}
                    </div>
                    {f.extracted.anomalie?.length > 0 && (
                      <div style={{ marginTop: 6, color: T.yellow }}>
                        {f.extracted.anomalie.map((a, i) => <div key={i}>⚠ {a}</div>)}
                      </div>
                    )}
                    {f.extracted.raccomandazioni && (
                      <div style={{ marginTop: 4, color: T.yellow }}>💡 {f.extracted.raccomandazioni}</div>
                    )}
                  </div>
                )}

                {/* Analyzing animation */}
                {f.status === "analyzing" && (
                  <div style={{ marginTop: 6, fontSize: 10, color: T.accent, fontStyle: "italic" }}>
                    <span style={{ animation: "pulse 1.5s infinite", display: "inline-block" }}>🔍</span> Claude sta leggendo il documento...
                    <style>{`@keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }`}</style>
                  </div>
                )}

                {f.status === "error" && (
                  <div style={{ marginTop: 6, fontSize: 10, color: T.red }}>{f.error || "Errore nell'analisi"}</div>
                )}
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// TAB: HISTORY
// ══════════════════════════════════════════════════════════════════════════
function HistoryTab({ inspections, sites }) {
  const [search, setSearch] = useState("");
  const [filterEsito, setFilterEsito] = useState("all");

  const filtered = inspections.filter(i => {
    const site = sites.find(s => s.id === i.sito);
    const matchSearch = !search || (site?.nome || "").toLowerCase().includes(search.toLowerCase()) || (i.note || "").toLowerCase().includes(search.toLowerCase()) || (i.fornitore || "").toLowerCase().includes(search.toLowerCase());
    const matchEsito = filterEsito === "all" || i.esito === filterEsito;
    return matchSearch && matchEsito;
  });

  return (
    <div>
      <Card>
        <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <Input label="Cerca" value={search} onChange={e => setSearch(e.target.value)} placeholder="Sito, fornitore, note..." />
          </div>
          <div style={{ minWidth: 150 }}>
            <Select label="Esito" options={[
              { value: "all", label: "Tutti" },
              { value: "ok", label: "✓ OK" },
              { value: "anomalia", label: "⚠ Anomalia" },
              { value: "negativo", label: "✗ Negativo" },
            ]} value={filterEsito} onChange={e => setFilterEsito(e.target.value)} />
          </div>
        </div>

        <div style={{ fontSize: 11, color: T.textDim, marginBottom: 10 }}>{filtered.length} controlli trovati</div>

        {filtered.length === 0 ? (
          <div style={{ padding: 30, textAlign: "center", color: T.textDim }}>
            {inspections.length === 0 ? "Nessun controllo registrato. Usa la tab \"Controllo\" per inserire il primo." : "Nessun risultato per i filtri selezionati."}
          </div>
        ) : (
          filtered.slice(0, 50).map(i => {
            const site = sites.find(s => s.id === i.sito);
            const cat = CATEGORIE_IMPIANTI.find(c => c.cod === i.categoria);
            const esitoColor = i.esito === "ok" || i.esito === "positivo" ? T.green : i.esito === "anomalia" || i.esito === "negativo" ? T.red : T.yellow;
            const esitoBg = i.esito === "ok" || i.esito === "positivo" ? T.greenDim : i.esito === "anomalia" || i.esito === "negativo" ? T.redDim : T.yellowDim;
            return (
              <div key={i.id} style={{
                padding: "12px 14px", borderBottom: `1px solid ${T.border}`,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <div style={{ fontSize: 11, color: T.textDim, minWidth: 80, fontWeight: 600 }}>{i.data}</div>
                  <div style={{ flex: 1, minWidth: 180 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: T.text }}>{site?.nome || i.sito}</div>
                    <div style={{ fontSize: 10, color: T.textSec, marginTop: 2 }}>
                      {cat?.icon} {cat?.nome} · {i.tipo === "preventivo" ? "Preventivo" : i.tipo === "correttivo" ? "Correttivo" : "Straordinario"}
                      {i.fornitore && ` · ${i.fornitore}`}
                      {i.tecnico && ` · Tec: ${i.tecnico}`}
                    </div>
                  </div>
                  <Badge color={esitoColor} bg={esitoBg}>{i.esito.toUpperCase()}</Badge>
                </div>
                {i.note && (
                  <div style={{ marginTop: 6, padding: "6px 10px", borderRadius: 6, background: T.surface, fontSize: 11, color: T.textSec, borderLeft: `3px solid ${esitoColor}` }}>
                    {i.note}
                  </div>
                )}
              </div>
            );
          })
        )}
      </Card>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// TAB: REPORT (Generazione report automatici via Claude API)
// ══════════════════════════════════════════════════════════════════════════
function ReportTab({ inspections, sites }) {
  const [reportType, setReportType] = useState(null);
  const [reportContent, setReportContent] = useState("");
  const [generating, setGenerating] = useState(false);
  const [filterSito, setFilterSito] = useState("all");

  const preventivi = inspections.filter(i => i.tipo === "preventivo" || i.tipoRapportino === "pdf-upload");
  const correttivi = inspections.filter(i => i.tipo === "correttivo" || i.tipoRapportino === "correttiva-pdf");

  const buildInspectionSummary = (list) => {
    return list.map(i => {
      const site = sites.find(s => s.id === i.sito);
      const cat = CATEGORIE_IMPIANTI.find(c => c.cod === i.categoria);
      return `- ${i.data} | ${site?.nome || i.sito} | ${cat?.nome || i.categoria} | Esito: ${i.esito} | Fornitore: ${i.fornitore || 'N/D'} | Note: ${i.note || 'nessuna'}`;
    }).join("\n");
  };

  const generateReport = async (type) => {
    setReportType(type);
    setGenerating(true);
    setReportContent("");

    const filteredInsp = filterSito === "all" ? inspections : inspections.filter(i => i.sito === filterSito);
    const prev = filteredInsp.filter(i => i.tipo === "preventivo" || i.tipoRapportino === "pdf-upload");
    const corr = filteredInsp.filter(i => i.tipo === "correttivo" || i.tipoRapportino === "correttiva-pdf");
    const siteName = filterSito === "all" ? "tutti i siti SMR" : sites.find(s => s.id === filterSito)?.nome || filterSito;

    let prompt = "";
    if (type === "preventiva") {
      prompt = `Sei un facility manager esperto. Genera un REPORT STATO MANUTENZIONE PREVENTIVA per ${siteName} della Società Multiservizi Rovereto (SMR).

Dati dei controlli preventivi registrati:
${prev.length > 0 ? buildInspectionSummary(prev) : "Nessun controllo preventivo registrato ancora."}

Dati dei controlli correttivi (per contesto):
${corr.length > 0 ? buildInspectionSummary(corr) : "Nessun intervento correttivo registrato."}

Genera il report con queste sezioni:
1. RIEPILOGO GENERALE - stato complessivo degli impianti controllati
2. CRITICITÀ RISCONTRATE - elenco per categoria impianto (elettrico, antincendio, HVAC, ecc.) con livello di gravità (alta/media/bassa)
3. ANOMALIE RICORRENTI - pattern di problemi che si ripetono
4. STATO PER IMPIANTO - tabella riepilogativa con semaforo (🟢🟡🔴) per ogni categoria
5. AZIONI RACCOMANDATE - interventi da pianificare con priorità e tempistica

Se non ci sono dati sufficienti, indica quali controlli mancano e dovrebbero essere programmati secondo le normative (UNI 11224 per antincendio, CEI per elettrico, ecc.).

Scrivi in italiano, formato professionale, conciso ma completo.`;
    } else {
      prompt = `Sei un facility manager esperto. Genera un REPORT ANALISI MANUTENZIONE CORRETTIVA per ${siteName} della Società Multiservizi Rovereto (SMR).

Dati degli interventi correttivi:
${corr.length > 0 ? buildInspectionSummary(corr) : "Nessun intervento correttivo registrato ancora."}

Dati manutenzione preventiva (per contesto):
${prev.length > 0 ? buildInspectionSummary(prev) : "Nessun controllo preventivo registrato."}

Genera il report con queste sezioni:
1. RIEPILOGO INTERVENTI - numero, tipologie, tempi, costi stimati
2. ANALISI GUASTI PER CATEGORIA - quali impianti generano più interventi correttivi
3. CAUSE RICORRENTI - pattern di guasti, possibili cause radice (root cause analysis)
4. RAPPORTO PREVENTIVA/CORRETTIVA - il rapporto dovrebbe essere 80/20; valuta la situazione attuale
5. MIGLIORIE DA PIANIFICARE - interventi strutturali per ridurre la correttiva, con stima priorità, investimento e payback
6. PIANO D'AZIONE - roadmap trimestrale con azioni concrete

Se non ci sono dati sufficienti, indica cosa monitorare e quali KPI implementare (MTBF, MTTR, costo per intervento, ecc.).

Scrivi in italiano, formato professionale, orientato all'azione.`;
    }

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }]
        })
      });
      const data = await response.json();
      const text = data.content?.map(b => b.type === "text" ? b.text : "").filter(Boolean).join("\n") || "Errore nella generazione del report.";
      setReportContent(text);
    } catch (err) {
      setReportContent("Errore nella connessione. Riprova.");
    }
    setGenerating(false);
  };

  return (
    <div>
      {/* Header con filtro sito */}
      <Card style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 4px" }}>📈 Report Automatici</h3>
        <p style={{ fontSize: 11, color: T.textSec, margin: "0 0 16px" }}>
          Genera report intelligenti basati sui dati dei controlli registrati
        </p>

        <div style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap", marginBottom: 16 }}>
          <div style={{ minWidth: 250 }}>
            <Select label="Filtra per sito" options={[
              { value: "all", label: "Tutti i siti" },
              ...sites.map(s => ({ value: s.id, label: `${s.id} - ${s.nome}` }))
            ]} value={filterSito} onChange={e => setFilterSito(e.target.value)} />
          </div>
          <div style={{ fontSize: 10, color: T.textDim, paddingBottom: 14 }}>
            {preventivi.length} preventivi · {correttivi.length} correttivi registrati
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {/* Button 1: Report Preventiva */}
          <button onClick={() => generateReport("preventiva")} disabled={generating} style={{
            padding: "20px", borderRadius: 12, border: `1px solid ${T.accent}33`,
            background: reportType === "preventiva" && !generating ? T.accentDim : T.surface,
            cursor: generating ? "wait" : "pointer", textAlign: "left", fontFamily: font,
          }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>📋</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: T.text }}>Stato Preventiva</div>
            <div style={{ fontSize: 11, color: T.textSec, marginTop: 4 }}>
              Criticità per impianto, anomalie ricorrenti, azioni raccomandate
            </div>
          </button>

          {/* Button 2: Report Correttiva */}
          <button onClick={() => generateReport("correttiva")} disabled={generating} style={{
            padding: "20px", borderRadius: 12, border: `1px solid ${T.orange}33`,
            background: reportType === "correttiva" && !generating ? "rgba(255,122,47,0.08)" : T.surface,
            cursor: generating ? "wait" : "pointer", textAlign: "left", fontFamily: font,
          }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>🔧</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: T.text }}>Analisi Correttiva</div>
            <div style={{ fontSize: 11, color: T.textSec, marginTop: 4 }}>
              Guasti ricorrenti, root cause, migliorie da pianificare, piano d'azione
            </div>
          </button>
        </div>
      </Card>

      {/* Generating indicator */}
      {generating && (
        <Card style={{ marginBottom: 20 }}>
          <div style={{ textAlign: "center", padding: "30px" }}>
            <div style={{ fontSize: 32, marginBottom: 12, animation: "pulse 1.5s infinite" }}>📊</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: T.accent }}>Generazione report in corso...</div>
            <div style={{ fontSize: 11, color: T.textSec, marginTop: 6 }}>Claude sta analizzando {inspections.length} controlli registrati</div>
            <style>{`@keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }`}</style>
          </div>
        </Card>
      )}

      {/* Report output */}
      {reportContent && !generating && (
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
              {reportType === "preventiva" ? "📋" : "🔧"}
              {reportType === "preventiva" ? "Report Stato Manutenzione Preventiva" : "Report Analisi Manutenzione Correttiva"}
            </h3>
            <div style={{ fontSize: 10, color: T.textDim }}>{today()}</div>
          </div>
          <div style={{
            padding: 20, borderRadius: 10, background: T.surface, border: `1px solid ${T.border}`,
            fontSize: 13, lineHeight: 1.7, color: T.textSec, whiteSpace: "pre-wrap",
          }}>
            {reportContent}
          </div>
        </Card>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// TAB: VDS (Videosorveglianza - Elenco telecamere)
// ══════════════════════════════════════════════════════════════════════════
const VDS_CAMERAS = [
  {id:1,anno:"2012",sede:"PALAZZO PRETORIO - P.zza Podestà",nome:"Entrata Municipio",tipo:"Fissa",modello:"Siqura BC820M1IR",conn:"F.O Comune",ip:"10.64.2.102"},
  {id:2,anno:"2013",sede:"PALAZZO COMORO - P.zza Podestà",nome:"Palazzo comoro PTZ",tipo:"DOME",modello:"Siqura Dome HSD820H1-EP",conn:"F.O Comune",ip:"10.64.2.106"},
  {id:3,anno:"2013",sede:"PALAZZO COMORO - P.zza Podestà",nome:"Piazza Podestà",tipo:"Fissa",modello:"Siqura BC820M1IR",conn:"F.O Comune",ip:"10.64.2.105"},
  {id:4,anno:"2018",sede:"URBAN CENTER - C.so Rosmini",nome:"Urban Center da C.so Rosmini",tipo:"Fissa",modello:"Avigilon 4.0C-H5A-BO1-IR",conn:"F.O Comune",ip:"10.64.2.227"},
  {id:5,anno:"2018",sede:"URBAN CENTER - C.so Rosmini",nome:"Urban Center da Garibaldi",tipo:"Fissa",modello:"Avigilon 4.0C-H5A-BO1-IR",conn:"F.O Comune",ip:"10.64.2.226"},
  {id:6,anno:"2018",sede:"UFFICI TECNICI - Via Cartiera",nome:"Via Cartiera",tipo:"Fissa",modello:"Siqura BC820M1IR",conn:"F.O Comune",ip:"10.64.2.110"},
  {id:7,anno:"2013",sede:"MUSEO CIVICO - B.go S. Caterina",nome:"Museo Civico Parcheggio",tipo:"Fissa",modello:"Siqura BC820M1IR",conn:"F.O Comune",ip:"10.64.2.111"},
  {id:8,anno:"2013",sede:"MUSEO CIVICO - B.go S. Caterina",nome:"Museo Civico S.Caterina",tipo:"Fissa",modello:"Siqura BC820M1IR",conn:"F.O Comune",ip:"10.64.2.112"},
  {id:9,anno:"2024",sede:"MUSEO CIVICO",nome:"Vicolo Parolari 1",tipo:"Fissa",modello:"Avigilon 8.0C-H5A-BO1-IR",conn:"F.O Comune",ip:"10.64.2.120"},
  {id:15,anno:"2013",sede:"PALAZZO SICHART",nome:"Palazzo Sichart",tipo:"Fissa",modello:"Siqura BC820M1IR",conn:"F.O Comune",ip:"10.64.2.108"},
  {id:16,anno:"2013",sede:"PALAZZO SICHART",nome:"Palazzo Sichart-PTZ",tipo:"DOME",modello:"Siqura Dome HSD820H1-EP",conn:"F.O Comune",ip:"10.64.2.109"},
  {id:17,anno:"2025",sede:"VIALE TRENTO NORD",nome:"Viale Trento Nord S.Ilario",tipo:"Multisensor",modello:"Avigilon 24C-H4A-3MH-180",conn:"F.O Comune",ip:"10.64.2.62"},
  {id:18,anno:"2013",sede:"STADIO QUERCIA",nome:"Stadio Quercia PTZ",tipo:"DOME",modello:"Siqura Dome HSD820H1-EP",conn:"RADIO TNDIGIT",ip:"10.127.3.193"},
  {id:19,anno:"2023",sede:"Ple ORSI (aiuola PMV)",nome:"Ple Orsi lato C.so Rosmini",tipo:"Multisensor",modello:"Avigilon 32C-H4A-4MH-360",conn:"F.O Comune",ip:"10.64.2.146"},
  {id:20,anno:"2023",sede:"Ple ORSI",nome:"Ple Orsi lato Stazione",tipo:"Multisensor",modello:"Avigilon 32C-H4A-4MH-360",conn:"F.O Comune",ip:"10.64.2.147"},
  {id:21,anno:"2025",sede:"SS240 zona industriale",nome:"SS240 zona industriale",tipo:"Multisensor",modello:"Avigilon 24C-H4A-3MH-180",conn:"F.O Comune",ip:"10.64.2.80"},
  {id:22,anno:"2023",sede:"ROTATORIA MORI STAZIONE",nome:"Rotatoria Mori stazione",tipo:"Multisensor",modello:"Avigilon 24C-H4A-3MH-180",conn:"RADIO TNDIGIT",ip:"10.127.10.194"},
  {id:24,anno:"2022",sede:"VIA CALCINARI",nome:"Via Calcinari",tipo:"DOME",modello:"Siqura Dome HSD820H1-EP",conn:"F.O Comune",ip:"10.64.2.104"},
  {id:25,anno:"2025",sede:"CENTRO NATATORIO",nome:"Piscina PTZ",tipo:"Multisensor",modello:"Avigilon 24C-H4A-3MH-180",conn:"RADIO TNDIGIT",ip:"10.127.15.193"},
  {id:26,anno:"2022",sede:"PIAZZA ROSMINI",nome:"Piazza Rosmini 1",tipo:"Fissa",modello:"Avigilon 8.0C-H5A-BO1-IR",conn:"F.O Comune",ip:"10.64.2.200"},
  {id:27,anno:"2022",sede:"PIAZZA ROSMINI",nome:"Piazza Rosmini 2",tipo:"Fissa",modello:"Avigilon 8.0C-H5A-BO1-IR",conn:"F.O Comune",ip:"10.64.2.201"},
  {id:28,anno:"2022",sede:"LARGO POSTA",nome:"Largo Posta - Poste",tipo:"Fissa",modello:"Avigilon 8.0C-H5A-BO1-IR",conn:"F.O Comune",ip:"10.64.2.206"},
  {id:29,anno:"2023",sede:"LARGO POSTA",nome:"Urban City incrocio Paoli-Fontana",tipo:"DOME",modello:"Avigilon 4.0C-H5A-IRPTZ",conn:"F.O Comune",ip:"10.64.2.205"},
  {id:31,anno:"2022",sede:"FONTANA URBAN CITY",nome:"Urban City Fontana",tipo:"Multisensor",modello:"Avigilon 32C-H4A-4MH-360",conn:"F.O Comune",ip:"10.64.2.221"},
  {id:32,anno:"2022",sede:"VIA DANTE/TARTAROTTI",nome:"Via Dante-Garibaldi",tipo:"Multisensor",modello:"Avigilon 32C-H4A-4MH-360",conn:"F.O Comune",ip:"10.64.2.208"},
  {id:33,anno:"2022",sede:"VIA DANTE/VIA SETAIOLI",nome:"Setaioli-Cavour-Dante",tipo:"Multisensor",modello:"Avigilon 32C-H4A-4MH-360",conn:"F.O Comune",ip:"10.64.2.210"},
  {id:34,anno:"2022",sede:"CORSO BETTINI MART",nome:"C.Bettini - Vle Trento",tipo:"Fissa",modello:"Avigilon 8.0C-H5A-BO1-IR",conn:"F.O Comune",ip:"10.64.2.213"},
  {id:36,anno:"2022",sede:"PARCO SANTA MARIA",nome:"Parco S.Maria ovest",tipo:"Multisensor",modello:"Avigilon 32C-H4A-4MH-360",conn:"F.O Comune",ip:"10.64.2.143"},
  {id:39,anno:"2023",sede:"VIA PAGANINI/REBORA",nome:"Paganini/Rebora",tipo:"Multisensor",modello:"Avigilon 32C-H4A-4MH-360",conn:"F.O Comune",ip:"10.64.2.130"},
  {id:41,anno:"2023",sede:"VIA MANZONI/MONTECORNO",nome:"Via Manzoni incrocio",tipo:"Multisensor",modello:"Avigilon 32C-H4A-4MH-360",conn:"F.O Comune",ip:"10.64.2.135"},
  {id:42,anno:"2023",sede:"ROTONDA SANTA MARIA",nome:"Rotonda S.Maria",tipo:"Multisensor",modello:"Avigilon 32C-H4A-4MH-360",conn:"F.O Comune",ip:"10.64.2.136"},
  {id:43,anno:"2023",sede:"AREA EX BIMAC",nome:"Lung.Leno sx - Ex Bimac",tipo:"Multisensor",modello:"Avigilon 24C-H4A-3MH-180",conn:"F.O Comune",ip:"10.64.2.137"},
  {id:44,anno:"2023",sede:"LARGO FOIBE",nome:"Largo Foibe",tipo:"Multisensor",modello:"Avigilon 24C-H4A-3MH-270",conn:"F.O Comune",ip:"10.64.2.140"},
  {id:45,anno:"2023",sede:"PIAZZA D. CHIESA",nome:"Piazza D.Chiesa",tipo:"Multisensor",modello:"Avigilon 24C-H4A-3MH-180",conn:"F.O Comune",ip:"10.64.2.141"},
  {id:46,anno:"2024",sede:"INCROCIO VIA CAVOUR",nome:"Halbherr-Cavour",tipo:"Fissa",modello:"Avigilon 4.0C-H5A-BO1-IR",conn:"F.O Comune",ip:"10.64.2.155"},
  {id:47,anno:"2024",sede:"INCROCIO VIA CAVOUR",nome:"Saibanti Cavour",tipo:"Fissa",modello:"Avigilon 4.0C-H5A-BO1-IR",conn:"F.O Comune",ip:"10.64.2.156"},
  {id:56,anno:"2025",sede:"PARCO ISTRIA",nome:"Parco Ex Ferrari Via Benacense",tipo:"Multisensor",modello:"Avigilon 24C-H4A-3MH-180",conn:"F.O Comune",ip:"10.64.2.79"},
  {id:66,anno:"2025",sede:"ROTATORIA SS12 VIA BENACENSE",nome:"Rotatoria Via Benacense",tipo:"Multisensor",modello:"Avigilon 24C-H4A-3MH-180",conn:"F.O Comune",ip:"10.64.2.52"},
  {id:67,anno:"2025",sede:"ROTATORIA SS240 - C.so Verona",nome:"Rotatoria SS240 C.so Verona",tipo:"Multisensor",modello:"Avigilon 32C-H4A-4MH-360",conn:"F.O Comune",ip:"10.64.2.60"},
  {id:68,anno:"2025",sede:"ROTATORIA SS12 CASERMA VVF",nome:"Rotatoria SS12 Caserma VVF",tipo:"Multisensor",modello:"Avigilon 24C-H4A-3MH-180",conn:"RADIO TNDIGIT",ip:"10.64.2.54"},
  {id:69,anno:"2025",sede:"VIALE TRENTO DIR. NORD",nome:"Viale Trento dir. Nord",tipo:"Fissa",modello:"Avigilon 8.0C-H5A-BO1-IR",conn:"F.O Comune",ip:"10.64.2.56"},
  {id:70,anno:"2025",sede:"VIALE TRENTO DIR. SUD",nome:"Viale Trento dir. Sud",tipo:"Fissa",modello:"Avigilon 8.0C-H5A-BO1-IR",conn:"F.O Comune",ip:"10.64.2.55"},
  {id:71,anno:"2024",sede:"BAITA DEGLI ALPINI",nome:"Baita degli Alpini (LTE+PV)",tipo:"Fissa",modello:"Avigilon 8.0C-H5A-BO1-IR",conn:"LTE",ip:"192.168.8.10"},
  {id:72,anno:"2023",sede:"PIAZZA LORETO",nome:"Piazza Loreto",tipo:"Multisensor",modello:"Avigilon 24C-H4A-3MH-180",conn:"LTE",ip:"192.168.2.11"},
  {id:73,anno:"2024",sede:"LAVINI DI MARCO",nome:"Lavini-Marco",tipo:"Fissa",modello:"Avigilon 8.0C-H5A-BO1-IR",conn:"LTE",ip:"192.168.6.10"},
  {id:74,anno:"2023",sede:"PARCO EX DE BELLAT",nome:"Parco Ex De Bellat (mobile)",tipo:"Fissa",modello:"Axis Q1798-LE",conn:"LTE",ip:"192.168.30.10"},
  {id:75,anno:"2025",sede:"PARCHEGGIO VIA FEDRIGOTTI",nome:"Parch. Fedrigotti (Borgo Sacco)",tipo:"Fissa",modello:"Avigilon 8.0C-H5A-BO1-IR",conn:"F.O Comune",ip:"10.64.20.5"},
  {id:76,anno:"2024",sede:"PARCO ALLA PISTA",nome:"Parco alla pista",tipo:"Fissa",modello:"Axis Q1798-LE",conn:"LTE",ip:"192.168.7.10"},
  {id:77,anno:"2025",sede:"CRM Ex Aragno - SS12",nome:"CRM Ex Aragno",tipo:"Fissa",modello:"Avigilon Bullet HSA",conn:"LTE",ip:"192.168.10.2"},
  {id:78,anno:"2025",sede:"Via Rialto - Valbusa Grande",nome:"Via Rialto-Valbusa Grande",tipo:"Multisensor",modello:"Avigilon 24C-H4A-3MH-180",conn:"LTE",ip:"10.64.21.10"},
  // LETTURA TARGHE
  {id:79,anno:"2013",sede:"LOC. SANT'ILARIO",nome:"S.Ilario dir. Sud",tipo:"LPR",modello:"Tattile Vega 2HD",conn:"F.O Comune",ip:"10.127.1.193"},
  {id:80,anno:"2023",sede:"LOC. SANT'ILARIO",nome:"S.Ilario dir. Nord",tipo:"LPR",modello:"Tattile Vega Smart",conn:"F.O Comune",ip:"10.127.1.194"},
  {id:83,anno:"2013",sede:"ROTATORIA SS240",nome:"Rotatoria SS240",tipo:"LPR",modello:"Tattile Vega 2HD",conn:"F.O Comune",ip:"10.64.2.73"},
  {id:84,anno:"2013",sede:"Ple ORSI dir. SUD",nome:"Pl Orsi LT SUD",tipo:"LPR",modello:"Tattile Vega 2HD",conn:"F.O Comune",ip:"10.64.2.237"},
  {id:85,anno:"2013",sede:"Ple ORSI dir. NORD",nome:"Pl Orsi LT NORD",tipo:"LPR",modello:"Tattile Vega 2HD",conn:"F.O Comune",ip:"10.64.2.236"},
  {id:88,anno:"2014",sede:"Rotatoria RoverCenter",nome:"RoverCenter IN",tipo:"LPR",modello:"Tattile Vega III-DT",conn:"RADIO TNDIGIT",ip:"10.127.17.193"},
  {id:89,anno:"2023",sede:"Rotatoria RoverCenter",nome:"RoverCenter OUT",tipo:"LPR",modello:"Tattile Vega Smart",conn:"RADIO TNDIGIT",ip:"10.127.17.194"},
  {id:91,anno:"2023",sede:"Via dei Colli",nome:"Viale dei Colli-P.zza Rosmini",tipo:"LPR",modello:"TS CAM 5MPX",conn:"F.O Comune",ip:"10.64.2.202"},
  {id:93,anno:"2025",sede:"STATALE SS12",nome:"SS12 incrocio Via Parteli",tipo:"LPR",modello:"TS CAM 5MPX",conn:"RAME CAT6",ip:"10.64.2.61"},
];

function VdsTab() {
  const [search, setSearch] = useState("");
  const [filterTipo, setFilterTipo] = useState("all");
  const [filterConn, setFilterConn] = useState("all");

  const filtered = VDS_CAMERAS.filter(c => {
    if (search && !c.nome.toLowerCase().includes(search.toLowerCase()) && !c.sede.toLowerCase().includes(search.toLowerCase()) && !c.ip.includes(search)) return false;
    if (filterTipo !== "all" && c.tipo !== filterTipo) return false;
    if (filterConn !== "all" && !c.conn.includes(filterConn)) return false;
    return true;
  });

  const tipi = [...new Set(VDS_CAMERAS.map(c => c.tipo))];
  const byTipo = {}; VDS_CAMERAS.forEach(c => { byTipo[c.tipo] = (byTipo[c.tipo] || 0) + 1; });
  const byConn = {}; VDS_CAMERAS.forEach(c => { const k = c.conn.includes("LTE") ? "LTE" : c.conn.includes("F.O") ? "Fibra Ottica" : c.conn.includes("RADIO") ? "Radio" : "Altro"; byConn[k] = (byConn[k] || 0) + 1; });

  const tipoIcon = { Fissa: "📷", DOME: "🔄", Multisensor: "👁", LPR: "🚗" };

  return (
    <div>
      {/* Map link */}
      <Card style={{ marginBottom: 16, background: "linear-gradient(135deg, #1A2740, #111B27)", border: `1px solid ${T.accent}33` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: T.text, display: "flex", alignItems: "center", gap: 8 }}>
              🗺️ Mappa Interattiva Videosorveglianza
            </div>
            <div style={{ fontSize: 11, color: T.textSec, marginTop: 4 }}>
              94 telecamere con coordinate GPS · schede tecniche al click · filtri per tipo e connettività
            </div>
          </div>
          <Btn onClick={() => window.open("/mappa-vds.html", "_blank")} style={{ background: T.accent }}>
            🗺️ Apri Mappa VDS
          </Btn>
        </div>
      </Card>

      {/* KPI */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 12, marginBottom: 20 }}>
        <Stat label="Telecamere totali" value={VDS_CAMERAS.length} color={T.accent} />
        {Object.entries(byTipo).map(([k, v]) => (
          <Stat key={k} label={k} value={v} color={T.text} sub={tipoIcon[k]} />
        ))}
      </div>

      {/* Connettività breakdown */}
      <Card style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 12px" }}>🌐 Connettività</h3>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {Object.entries(byConn).map(([k, v]) => (
            <div key={k} style={{ padding: "8px 16px", borderRadius: 8, background: T.surface, border: `1px solid ${T.border}`, textAlign: "center" }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: T.accent }}>{v}</div>
              <div style={{ fontSize: 10, color: T.textDim }}>{k}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Filters */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: 1, minWidth: 200 }}><Input label="Cerca (nome, sede, IP)" value={search} onChange={e => setSearch(e.target.value)} placeholder="es. Piazza Rosmini, 10.64..." /></div>
          <div style={{ minWidth: 130 }}><Select label="Tipo" options={[{ value: "all", label: "Tutti" }, ...tipi.map(t => ({ value: t, label: `${tipoIcon[t] || "📷"} ${t}` }))]} value={filterTipo} onChange={e => setFilterTipo(e.target.value)} /></div>
          <div style={{ minWidth: 130 }}><Select label="Connettività" options={[{ value: "all", label: "Tutte" }, { value: "F.O", label: "Fibra Ottica" }, { value: "LTE", label: "LTE" }, { value: "RADIO", label: "Radio" }]} value={filterConn} onChange={e => setFilterConn(e.target.value)} /></div>
        </div>
      </Card>

      {/* Camera list */}
      <Card>
        <h3 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 12px" }}>📹 Elenco Telecamere — {filtered.length} risultati</h3>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${T.borderLight}` }}>
                {["ID", "Sede", "Denominazione", "Tipo", "Modello", "Conn.", "IP", "Anno"].map(h => (
                  <th key={h} style={{ padding: "8px 8px", textAlign: "left", fontSize: 9, color: T.textDim, textTransform: "uppercase", letterSpacing: 0.6, fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} style={{ borderBottom: `1px solid ${T.border}` }}>
                  <td style={{ padding: "7px 8px", color: T.textDim, fontWeight: 600 }}>{c.id}</td>
                  <td style={{ padding: "7px 8px", color: T.text, fontWeight: 600, maxWidth: 180 }}>{c.sede}</td>
                  <td style={{ padding: "7px 8px", color: T.textSec }}>{c.nome}</td>
                  <td style={{ padding: "7px 8px" }}><Badge color={c.tipo === "LPR" ? T.yellow : T.accent} bg={c.tipo === "LPR" ? T.yellowDim : T.accentDim}>{tipoIcon[c.tipo]} {c.tipo}</Badge></td>
                  <td style={{ padding: "7px 8px", color: T.textSec, fontSize: 10 }}>{c.modello}</td>
                  <td style={{ padding: "7px 8px" }}><Badge color={c.conn.includes("LTE") ? T.orange : T.green} bg={c.conn.includes("LTE") ? "rgba(255,122,47,0.12)" : T.greenDim}>{c.conn.includes("LTE") ? "LTE" : c.conn.includes("RADIO") ? "Radio" : "F.O"}</Badge></td>
                  <td style={{ padding: "7px 8px", color: T.textDim, fontFamily: "monospace", fontSize: 10 }}>{c.ip}</td>
                  <td style={{ padding: "7px 8px", color: T.textDim }}>{c.anno}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// TAB: SCADENZARIO
// ══════════════════════════════════════════════════════════════════════════
function ScadenzeTab() {
  const [filterTipo, setFilterTipo] = useState("all");
  const [filterStato, setFilterStato] = useState("all");

  const todayDate = new Date();
  todayDate.setHours(0,0,0,0);

  const withStatus = SCADENZE_DEFAULT.map(s => {
    const scad = new Date(s.scadenza);
    scad.setHours(0,0,0,0);
    const diffMs = scad - todayDate;
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    let stato = "ok";
    let statoLabel = "In regola";
    let color = T.green;
    let bg = T.greenDim;

    if (diffDays < 0) {
      stato = "scaduto"; statoLabel = `Scaduto da ${Math.abs(diffDays)}g`; color = T.red; bg = T.redDim;
    } else if (diffDays <= 15) {
      stato = "imminente"; statoLabel = `Scade tra ${diffDays}g`; color = T.red; bg = T.redDim;
    } else if (diffDays <= 30) {
      stato = "prossimo"; statoLabel = `Scade tra ${diffDays}g`; color = T.orange; bg = "rgba(255,122,47,0.12)";
    } else if (diffDays <= 90) {
      stato = "attenzione"; statoLabel = `Scade tra ${diffDays}g`; color = T.yellow; bg = T.yellowDim;
    }
    return { ...s, diffDays, stato, statoLabel, color, bg };
  }).sort((a, b) => a.diffDays - b.diffDays);

  const scaduti = withStatus.filter(s => s.stato === "scaduto").length;
  const imminenti = withStatus.filter(s => s.stato === "imminente" || s.stato === "prossimo").length;
  const attenzione = withStatus.filter(s => s.stato === "attenzione").length;
  const inRegola = withStatus.filter(s => s.stato === "ok").length;

  const tipologie = [...new Set(SCADENZE_DEFAULT.map(s => s.tipologia))];

  const filtered = withStatus.filter(s => {
    if (filterTipo !== "all" && s.tipologia !== filterTipo) return false;
    if (filterStato === "critico" && s.stato !== "scaduto" && s.stato !== "imminente") return false;
    if (filterStato === "attenzione" && s.stato !== "attenzione" && s.stato !== "prossimo") return false;
    if (filterStato === "ok" && s.stato !== "ok") return false;
    return true;
  });

  // Notifiche email: predisposizione per scenario Make (da configurare)

  return (
    <div>
      {/* KPI Scadenze */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 12, marginBottom: 20 }}>
        <Stat label="Scaduti" value={scaduti} color={scaduti > 0 ? T.red : T.green} />
        <Stat label="In scadenza (30g)" value={imminenti} color={imminenti > 0 ? T.orange : T.green} />
        <Stat label="Attenzione (90g)" value={attenzione} color={attenzione > 0 ? T.yellow : T.green} />
        <Stat label="In regola" value={inRegola} color={T.green} />
      </div>

      {/* Filters */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ minWidth: 200 }}>
            <Select label="Tipologia" options={[
              { value: "all", label: "Tutte le tipologie" },
              ...tipologie.map(t => ({ value: t, label: t }))
            ]} value={filterTipo} onChange={e => setFilterTipo(e.target.value)} />
          </div>
          <div style={{ minWidth: 150 }}>
            <Select label="Stato" options={[
              { value: "all", label: "Tutti" },
              { value: "critico", label: "🔴 Scaduti / Imminenti" },
              { value: "attenzione", label: "🟡 Attenzione" },
              { value: "ok", label: "🟢 In regola" },
            ]} value={filterStato} onChange={e => setFilterStato(e.target.value)} />
          </div>
          <div style={{ fontSize: 11, color: T.textDim, paddingBottom: 14 }}>{filtered.length} scadenze</div>
        </div>
      </Card>

      {/* Scadenze list */}
      <Card>
        <h3 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8 }}>
          ⏰ Scadenzario Impianti
          <span style={{ fontSize: 10, fontWeight: 400, color: T.textDim }}>— dati da SharePoint DVR-sicurezza</span>
        </h3>

        {filtered.map(item => (
          <div key={item.id} style={{
            padding: "12px 14px", borderBottom: `1px solid ${T.border}`,
            borderLeft: `4px solid ${item.color}`,
            background: item.stato === "scaduto" ? "rgba(255,77,79,0.04)" : "transparent",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              {/* Semaforo */}
              <div style={{
                width: 12, height: 12, borderRadius: "50%", background: item.color, flexShrink: 0,
                boxShadow: item.stato === "scaduto" || item.stato === "imminente" ? `0 0 8px ${item.color}` : "none",
              }} />

              {/* Info principale */}
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: T.text }}>{item.title}</div>
                <div style={{ fontSize: 10, color: T.textSec, marginTop: 2 }}>
                  {item.tipologia} · {item.verificatore || "Da assegnare"}
                </div>
              </div>

              {/* Date */}
              <div style={{ textAlign: "right", minWidth: 120 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: item.color }}>{item.scadenza}</div>
                <div style={{ fontSize: 10, color: T.textDim }}>Ultimo: {item.ultimoControllo || "N/D"}</div>
              </div>

              {/* Badge stato */}
              <Badge color={item.color} bg={item.bg}>{item.statoLabel}</Badge>
            </div>

            {item.note && (
              <div style={{ marginTop: 6, fontSize: 10, color: T.yellow, fontWeight: 600, paddingLeft: 24 }}>
                📝 {item.note}
              </div>
            )}
          </div>
        ))}
      </Card>
    </div>
  );
}

