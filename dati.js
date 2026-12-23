// Dati salvati sul telefono e sincronizzazione con Firebase Realtime Database (REST)
const CHIAVE = 'spesaComune';

function nuovoId(n = 12) {
  const lettere = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), b => lettere[b % lettere.length]).join('');
}

const DB_PREDEFINITO = ''; // sito pubblico: l'indirizzo arriva con il codice invito

let stato = { me: null, db: '', gruppi: {}, coda: [] };
try { Object.assign(stato, JSON.parse(localStorage.getItem(CHIAVE)) || {}); } catch (e) {}
if (!stato.db) stato.db = DB_PREDEFINITO;

function salva() {
  try { localStorage.setItem(CHIAVE, JSON.stringify(stato)); } catch (e) {}
}

function urlValido(u) {
  return /^https:\/\/[a-z0-9-]+(\.firebaseio\.com|\.[a-z0-9-]+\.firebasedatabase\.app)$/.test(u) ||
         /^http:\/\/127\.0\.0\.1:\d+$/.test(u); // solo per le prove
}

// Applica una modifica (percorso dentro il gruppo) ai dati locali; valore null = elimina
function applica(dati, percorso, valore) {
  const parti = percorso.split('/');
  let nodo = dati;
  parti.slice(0, -1).forEach(k => { if (!nodo[k]) nodo[k] = {}; nodo = nodo[k]; });
  const ultima = parti[parti.length - 1];
  if (valore === null) delete nodo[ultima]; else nodo[ultima] = valore;
}

function scrivi(gid, percorso, valore) {
  const g = stato.gruppi[gid];
  applica(g.dati, percorso, valore);
  if (g.db) stato.coda.push({ db: g.db, gid, percorso, valore });
  salva();
  invia();
}

async function richiesta(url, opzioni = {}) {
  const controllo = new AbortController();
  const timer = setTimeout(() => controllo.abort(), 10000);
  try {
    const r = await fetch(url, { ...opzioni, signal: controllo.signal });
    if (!r.ok) throw Object.assign(new Error('Il database ha risposto ' + r.status), { rifiutata: [400, 401, 403].includes(r.status) });
    return await r.json();
  } finally { clearTimeout(timer); }
}

const indirizzo = (db, gid, percorso) => `${db}/gruppi/${gid}${percorso ? '/' + percorso : ''}.json`;

let invio = null; // le modifiche partono una alla volta, in ordine
function invia() {
  if (!invio) invio = (async () => {
    try {
      while (stato.coda.length) {
        const op = stato.coda[0];
        try {
          await richiesta(indirizzo(op.db, op.gid, op.percorso), op.valore === null
            ? { method: 'DELETE' } : { method: 'PUT', body: JSON.stringify(op.valore) });
        } catch (e) {
          if (!e.rifiutata) throw e; // manca la rete: si riprova
          avviso('Una modifica è stata rifiutata dal database'); // e non blocca le altre
        }
        stato.coda.shift();
        salva();
      }
      return true;
    } catch (e) { return false; } // si riprova al giro successivo
  })().finally(() => { invio = null; });
  return invio;
}

// Scarica il gruppo; restituisce false se non si riesce a collegarsi
async function scarica(gid) {
  const g = stato.gruppi[gid];
  if (!g || !g.db) return true;
  if (!await invia()) return false;
  try {
    const dati = await richiesta(indirizzo(g.db, gid));
    if (dati && stato.gruppi[gid]) {
      stato.coda.filter(op => op.gid === gid).forEach(op => applica(dati, op.percorso, op.valore));
      g.dati = dati;
      salva();
    }
    return true;
  } catch (e) { return false; }
}

// Codice invito: contiene l'indirizzo del database e l'id della lista
function creaCodice(gid) {
  const testo = JSON.stringify({ d: stato.gruppi[gid].db, g: gid });
  return 'SPESA1.' + btoa(testo).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function leggiCodice(testo) {
  const trovato = testo.match(/SPESA1\.([A-Za-z0-9_-]+)/);
  if (!trovato) return null;
  try {
    const o = JSON.parse(atob(trovato[1].replace(/-/g, '+').replace(/_/g, '/')));
    return urlValido(o.d) && /^[A-Za-z0-9]{10,40}$/.test(o.g) ? o : null;
  } catch (e) { return null; }
}
