const $ = s => document.querySelector(s);
const testata = $('#testata'), contenuto = $('#contenuto'), schede = $('#schede'), finestra = $('#finestra');
let vista = 'home', gid = null, scheda = 'spesa', lunedi = inizioSettimana(new Date()), online = true;
let giorno = new Date(), modoPasti = 'giorno'; // i pasti si aprono sul giorno di oggi
let avatarScelto = `gatto.0.0.${coloreACaso()}`, ultimoHtml = '';

// ---------- utilità ----------
const pulisci = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const euro = cent => (cent / 100).toFixed(2).replace('.', ',') + ' €';
const voci = o => Object.entries(o || {});
const gruppo = () => stato.gruppi[gid].dati;
const membro = id => (gruppo().membri || {})[id] || (gruppo().ex || {})[id] || { nome: 'Ex membro', avatar: 'gatto' };
const chiaveData = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function inizioSettimana(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7, 12); }
const pulsante = (azione, testo, classe = '', id = '') => `<button class="${classe}" data-azione="${azione}" data-id="${pulisci(id)}">${testo}</button>`;

let timerAvviso, timerEntrata;
function avviso(testo) {
  $('#avviso').textContent = testo;
  $('#avviso').classList.remove('nascosto');
  clearTimeout(timerAvviso);
  timerAvviso = setTimeout(() => $('#avviso').classList.add('nascosto'), 3000);
}
function apri(html) { finestra.innerHTML = `<div class="foglio">${html}${pulsante('chiudi', 'Chiudi', 'chiaro largo')}</div>`; finestra.classList.remove('nascosto'); }
function chiudi() { finestra.classList.add('nascosto'); finestra.innerHTML = ''; }

// Il creatore è scritto nei primi 12 caratteri dell'id. Le liste vecchie non lo hanno: le può rinominare chiunque
function puoRinominare() {
  const creatore = gid.slice(0, 12), d = gruppo();
  return creatore === stato.me.id || !(d.membri?.[creatore] || d.ex?.[creatore]);
}

// ---------- schermate ----------
function disegna() {
  if (!stato.me) vista = 'profilo';
  let titolo = 'Spesa Comune', sinistra = '', destra = '', html = '';
  if (vista === 'profilo') { titolo = stato.me ? 'Il tuo profilo' : 'Crea il tuo profilo'; html = vistaProfilo(); if (stato.me) sinistra = pulsante('home', '‹'); }
  else if (vista === 'home') html = vistaHome();
  else {
    titolo = gruppo().nome || 'Lista'; sinistra = pulsante('home', '‹'); destra = (puoRinominare() ? pulsante('rinomina', '✏️') : '') + pulsante('invita', 'Invita');
    html = (online ? '' : '<p class="scheda tenue">Senza connessione: le modifiche verranno inviate appena torna.</p>') +
      { spesa: vistaSpesa, conti: vistaConti, pasti: () => vistaSettimana(false), turni: () => vistaSettimana(true) }[scheda]();
  }
  const pagina = vista === 'gruppo' ? scheda : vista;
  if (document.body.dataset.pagina !== pagina) {
    document.body.dataset.pagina = pagina;
    contenuto.classList.remove('entra'); void contenuto.offsetWidth; contenuto.classList.add('entra');
    clearTimeout(timerEntrata);
    timerEntrata = setTimeout(() => contenuto.classList.remove('entra'), 600);
  }
  testata.innerHTML = `${sinistra}<h1>${pulisci(titolo)}</h1>${destra}`;
  schede.classList.toggle('nascosto', vista !== 'gruppo');
  schede.innerHTML = [['spesa', '🛒', 'Spesa'], ['conti', '💶', 'Pagamenti'], ['pasti', '🍝', 'Calendario'], ['turni', '🧽', 'Turni']]
    .map(([id, icona, nome]) => pulsante('scheda', `<span>${icona}</span>${nome}`, id === scheda ? 'attiva' : '', id)).join('');
  if (html === ultimoHtml) return;
  // conserva quello che si sta scrivendo quando arrivano novità dagli altri
  const scritti = {}; contenuto.querySelectorAll('input[id]').forEach(i => scritti[i.id] = i.value);
  const attivo = document.activeElement && contenuto.contains(document.activeElement) ? document.activeElement.id : '';
  contenuto.innerHTML = ultimoHtml = html;
  Object.entries(scritti).forEach(([id, v]) => { const i = document.getElementById(id); if (i) i.value = v; });
  if (attivo && document.getElementById(attivo)) document.getElementById(attivo).focus({ preventScroll: true });
}

// stessa chiave dei pulsanti: "cappello:occhiali"
const NOMI_ACCESSORI = { '1:0': 'Cappellino da festa', '2:0': 'Corona', '3:0': 'Cilindro', '4:0': 'Cappello da chef', '5:0': 'Cappellino con l\'elica', '6:0': 'Cappello da strega',
  '7:0': 'Cappello da cowboy', '8:0': 'Fiocco', '9:0': 'Boccale', '10:0': 'Manganello', '11:0': 'Sigaretta', '0:1': 'Occhiali tondi', '0:2': 'Occhiali da sole', '0:5': 'Monocolo' };

function vistaProfilo() {
  const p = parti(avatarScelto);
  return `<div class="anteprima">${avatar(avatarScelto)}${pulsante('caso', '🎲 A caso', 'chiaro piccolo')}</div>
    <div class="scheda"><label for="nomeProfilo">Come ti chiami?</label>
      <input id="nomeProfilo" maxlength="20" value="${pulisci(stato.me?.nome || '')}">
      <h3>Animale</h3><div class="griglia-avatar">${Object.keys(AVATAR).map(a =>
        pulsante('scegliAvatar', avatar(unisci({ ...p, animale: a })), a === p.animale ? 'scelto' : '', a)).join('')}</div>
      <h3>Accessorio${NOMI_ACCESSORI[p.cappello + ':' + p.occhiali] ? ': ' + NOMI_ACCESSORI[p.cappello + ':' + p.occhiali] : ''}</h3><div class="griglia-avatar">${[[0, 0], ...CAPPELLI.slice(1).map((_, i) => [i + 1, 0]), ...OCCHIALI_SCELTA.map(o => [0, o])].map(([c, o]) =>
        pulsante('accessorio', avatar(unisci({ ...p, cappello: c, occhiali: o })), p.cappello === c && p.occhiali === o ? 'scelto' : '', c + ':' + o)).join('')}</div>
    </div>${pulsante('salvaProfilo', 'Salva', 'largo')}`;
}

// disegnini della spesa per decorare la schermata iniziale
const DISEGNI = [
  // carota
  '<path d="M28 20C30 10 35 7 39 8C39 14 35 19 29 22Z" fill="#6cb356"/><path d="M29 23C35 16 42 16 45 19C41 25 35 26 30 25Z" fill="#6cb356"/><path d="M15 20C21 15 33 19 31 27C28 33 15 42 6 43C7 34 10 24 15 20Z" fill="#f58a2a"/><path d="M15 27l6 3M11 34l5 2" fill="none"/>',
  // mela
  '<path d="M24 16C31 9 43 14 41 27C39 39 31 45 24 40C17 45 9 39 7 27C5 14 17 9 24 16Z" fill="#e5533f"/><path d="M24 16Q23 9 27 5" fill="none"/><path d="M26 11C29 5 36 5 39 7C36 12 31 13 26 11Z" fill="#6cb356"/>',
  // pane
  '<path d="M9 23C2 19 6 9 16 11C20 6 29 6 33 11C43 9 47 19 39 23V39Q39 42 36 42H12Q9 42 9 39Z" fill="#eaae5f"/><path d="M17 19l-3 7M26 18l-3 7M35 19l-3 7" fill="none"/>',
  // latte
  '<path d="M13 18L18 7H30L35 18V43H13Z" fill="#fffdf8"/><path d="M13 25H35V35H13Z" fill="#8ec8ee"/><path d="M13 18H35M18 7l5 11" fill="none"/>',
  // pomodoro
  '<path d="M24 15C37 12 45 20 43 29C41 39 33 43 24 43C15 43 7 39 5 29C3 20 11 12 24 15Z" fill="#ee5b3c"/><path d="M24 17L15 12L22 13L24 6L27 13L34 11L28 17L35 21L25 19L18 22L21 17Z" fill="#6cb356"/>',
  // pesce
  '<path d="M35 24L45 15Q42 24 45 33Z" fill="#6fb6c9"/><path d="M4 24C12 10 30 11 37 24C30 37 12 38 4 24Z" fill="#8fd0dd"/><path d="M19 15Q25 24 19 33" fill="none"/><path d="M11 21h1.5" fill="none"/>'
];
const disegno = (i, classe) => `<svg class="${classe}" viewBox="0 0 48 48">${DISEGNI[i]}</svg>`;

// un carrello per lista: il colore dipende dalla posizione, così liste vicine non si ripetono
const TINTE_CARRELLO = ['#e5533f', '#5fae5a', '#4f9fd8', '#9b6fcf', '#f4bf2f', '#ea6f9a', '#38b2a3'];
function carrello(id, classe) {
  const tinta = TINTE_CARRELLO[Object.keys(stato.gruppi).indexOf(id) % TINTE_CARRELLO.length];
  return `<svg class="${classe}" viewBox="0 0 48 48"><path d="M12 14H44L39 31H17Z" fill="${tinta}"/><path d="M21 19l1 7M28 19v7M35 19l-1 7" fill="none" stroke="#fff"/>
    <path d="M9 8l8 23l-3 5H39" fill="none"/><path d="M3 8H9" fill="none" stroke="${tinta}" stroke-width="5"/><circle cx="18" cy="41" r="3" fill="#fffdf8"/><circle cx="35" cy="41" r="3" fill="#fffdf8"/></svg>`;
}

function vistaHome() {
  const oggi = chiaveData(new Date());
  let inTutto = 0;
  const liste = voci(stato.gruppi).map(([id, g]) => {
    const d = g.dati, daComprare = voci(d.spesa).filter(v => !v[1].comprato).length;
    const netto = Object.values(conti(d)).reduce((t, c) => t + c.tiDeve - c.devi, 0);
    const lavi = ['pranzo', 'cena'].filter(p => d.turni?.[oggi]?.[p]?.[stato.me.id]);
    inTutto += daComprare;
    const etichette = [
      daComprare ? `<span class="etichetta">${daComprare} da comprare</span>` : '',
      netto > 0 ? `<span class="etichetta entrata">ti devono ${euro(netto)}</span>` : netto < 0 ? `<span class="etichetta uscita">devi ${euro(-netto)}</span>` : '',
      lavi.length ? `<span class="etichetta piena">oggi lavi a ${lavi.join(' e ')}</span>` : ''
    ].join('');
    return pulsante('apri', `<span class="cresce"><span class="titolo">${pulisci(d.nome)}</span><span class="pila">${voci(d.membri).slice(0, 5).map(([, m]) => avatar(m.avatar)).join('')}</span>
      <span class="etichette">${etichette || '<span class="etichetta">tutto a posto</span>'}</span>${g.db ? '' : '<span class="tenue">solo su questo telefono</span>'}</span>
      ${carrello(id, 'disegno')}`, 'lista', id);
  }).join('');
  const frase = !liste ? 'Crea la tua prima lista' : inTutto === 0 ? 'Niente da comprare, per ora' : inTutto === 1 ? "C'è 1 cosa da comprare" : `Ci sono ${inTutto} cose da comprare`;
  return `${pulsante('profilo', `${avatar(stato.me.avatar)}<span class="cresce"><span class="ciao">Ciao ${pulisci(stato.me.nome)}!</span><span>${frase}</span></span><span class="fregio">${DISEGNI.map((_, i) => disegno(i, '')).join('')}</span>`, 'saluto')}
    ${liste ? '<h2>Le tue liste</h2>' + liste : '<p class="vuoto">Non hai ancora nessuna lista.</p>'}
    ${pulsante('nuova', '+ Nuova lista', 'largo')}${pulsante('unisciti', 'Ho un codice invito', 'chiaro largo')}`;
}

const chiPulisce = (d, data, pasto) => Object.keys(d.turni?.[data]?.[pasto] || {})
  .map(id => `<span class="addetto">${avatar(membro(id).avatar)}<span>${pulisci(membro(id).nome)}</span></span>`).join('');

// una riga sola, e solo per chi oggi deve pulire
function turnoDiOggi(d) {
  const oggi = chiaveData(new Date());
  const pasti = ['pranzo', 'cena'].filter(p => d.turni?.[oggi]?.[p]?.[stato.me.id]);
  return pasti.length ? `<div class="turno-mio"><span>🧽</span>Tocca a te pulire a ${pasti.join(' e a ')}</div>` : '';
}

function vistaSpesa() {
  const d = gruppo();
  const riga = ([id, x]) => `<div class="riga ${x.comprato ? 'comprato' : ''}">
    ${pulsante('compra', x.comprato ? '✓' : '', 'spunta' + (x.comprato ? ' fatta' : ''), id)}
    <div class="cresce"><div class="nome">${pulisci(x.nome)}</div><div class="autore tenue">${avatar(membro(x.da).avatar)}<span>${pulisci(membro(x.da).nome)}${x.comprato ? ' · preso da ' + pulisci(membro(x.comprato).nome) : ''}</span></div></div>
    ${pulsante('togliSpesa', '✕', 'rosso piccolo', id)}</div>`;
  const tutti = voci(d.spesa).sort((a, b) => a[1].quando - b[1].quando);
  const daFare = tutti.filter(v => !v[1].comprato), fatti = tutti.filter(v => v[1].comprato);
  return `${turnoDiOggi(d)}<div class="scheda membri">${voci(d.membri).map(([, m]) => `<div class="membro">${avatar(m.avatar)}<br>${pulisci(m.nome)}</div>`).join('')}</div>
    ${tutti.length ? `<div class="eroe progresso"><div class="cresce">${daFare.length ? `<strong>${fatti.length} di ${tutti.length}</strong><span>${daFare.length === 1 ? 'rimane 1 cosa' : `rimangono ${daFare.length} cose`} da comprare</span>` : '<strong>Spesa completata! 🎉</strong>'}<progress max="${tutti.length}" value="${fatti.length}"></progress></div>${carrello(gid, 'timbro')}</div>` : ''}
    <div class="aggiungi piccola"><input id="ingrediente" maxlength="60" placeholder="Aggiungi ingrediente">${pulsante('aggiungiSpesa', '+')}</div>
    <h2>Da comprare (${daFare.length})</h2><div class="scheda">${daFare.map(riga).join('') || '<p class="vuoto">Niente da comprare.</p>'}</div>
    ${fatti.length ? `<h2>Comprati</h2><div class="scheda">${fatti.map(riga).join('')}</div>` : ''}
    ${pulsante('esci', 'Esci da questa lista', 'rosso largo')}`;
}

// Quote aperte tra ogni coppia di persone. Quelle nei due sensi si sottraggono:
// "coperto" dice quanto di ogni quota è già compensato (prima le più vecchie)
function compensazioni(d = gruppo()) {
  const coppie = {}, coperto = {};
  voci(d.pagamenti).sort((a, b) => a[1].quando - b[1].quando).forEach(([id, p]) => voci(p.quote).forEach(([chi, q]) => {
    if (chi === p.pagante || p.saldati?.[chi] || !q) return;
    const chiave = [chi, p.pagante].sort().join('|');
    (coppie[chiave] || (coppie[chiave] = [])).push({ id, chi, a: p.pagante, q });
  }));
  Object.values(coppie).forEach(quote => {
    const totale = debitore => quote.filter(x => x.chi === debitore).reduce((t, x) => t + x.q, 0);
    const comune = Math.min(totale(quote[0].chi), totale(quote[0].a));
    const resto = {};
    quote.forEach(x => {
      if (!(x.chi in resto)) resto[x.chi] = comune;
      const c = Math.min(resto[x.chi], x.q);
      resto[x.chi] -= c;
      coperto[x.id + ':' + x.chi] = c;
    });
  });
  return { coppie, coperto };
}

// I miei conti con ogni altra persona
function conti(d = gruppo()) {
  const totali = {};
  Object.values(compensazioni(d).coppie).forEach(quote => quote.forEach(x => {
    const altro = x.a === stato.me.id ? x.chi : x.chi === stato.me.id ? x.a : null;
    if (!altro) return;
    const c = totali[altro] || (totali[altro] = { tiDeve: 0, devi: 0, quote: [] });
    c[x.a === stato.me.id ? 'tiDeve' : 'devi'] += x.q;
    c.quote.push(`pagamenti/${x.id}/saldati/${x.chi}`);
  }));
  return totali;
}

function statoQuota(id, p, chi, q, coperto) {
  if (chi === p.pagante) return `<span class="tenue">quota ${chi === stato.me.id ? 'tua' : 'sua'}</span>`;
  const v = id + ':' + chi, c = coperto[v] || 0;
  if (p.saldati?.[chi]) return pulsante('salda', 'Saldato ✓', 'piccolo', v);
  if (q && c === q) return '<span class="compensato">Saldato ✓<small>compensato</small></span>';
  return pulsante('salda', c ? 'Restano ' + euro(q - c) : 'Da saldare', 'piccolo chiaro', v);
}

function vistaConti() {
  const pagamenti = voci(gruppo().pagamenti)
    .filter(([, p]) => p.pagante === stato.me.id || p.quote?.[stato.me.id] !== undefined)
    .sort((a, b) => b[1].quando - a[1].quando);
  const miei = conti(), totale = Object.values(miei).reduce((t, c) => t + c.tiDeve - c.devi, 0);
  const bilancio = voci(miei).map(([chi, c]) => {
    const nome = pulisci(membro(chi).nome), netto = c.tiDeve - c.devi;
    const frase = netto > 0 ? `<strong>${nome}</strong> deve dare a te` : netto < 0 ? `Devi dare a <strong>${nome}</strong>` : `Tu e <strong>${nome}</strong> siete pari`;
    const dettaglio = c.tiDeve && c.devi ? `<div class="tenue">${nome} ti deve ${euro(c.tiDeve)}, tu devi ${euro(c.devi)}: si sottraggono</div>` : '';
    return `<div class="riga bilancio">${avatar(membro(chi).avatar)}<div class="cresce">${frase}${dettaglio}</div><span class="importo ${netto > 0 ? 'entrata' : netto < 0 ? 'uscita' : ''}">${euro(Math.abs(netto))}</span></div>
      ${pulsante('saldaTutto', 'Segna tutto come saldato', 'chiaro piccolo largo', chi)}`;
  }).join('');
  const { coperto } = compensazioni();
  const elenco = pagamenti.map(([id, p]) => `<div class="scheda"><div class="riga"><div class="cresce"><h3>${pulisci(p.titolo)}</h3>
    <span class="tenue">ha pagato ${pulisci(membro(p.pagante).nome)}</span></div><span class="importo">${euro(p.cent)}</span></div>
    ${voci(p.quote).sort((a, b) => (b[0] === p.pagante) - (a[0] === p.pagante)).map(([chi, q]) => `<div class="riga quota">${avatar(membro(chi).avatar)}<div class="cresce">${pulisci(membro(chi).nome)} · ${euro(q)}</div>
      ${statoQuota(id, p, chi, q, coperto)}</div>`).join('')}
    ${p.pagante === stato.me.id ? pulsante('togliPagamento', 'Elimina', 'rosso piccolo largo', id) : ''}</div>`).join('');
  return `<div class="eroe saldo"><span>${totale > 0 ? 'In totale devi ricevere' : totale < 0 ? 'In totale devi dare' : 'In totale'}</span><strong>${totale ? euro(Math.abs(totale)) : 'Sei in pari'}</strong></div>
    ${bilancio ? `<div class="scheda"><h3>Il tuo bilancio</h3>${bilancio}</div>` : ''}
    ${pulsante('nuovoPagamento', '+ Apri un pagamento', 'largo')}<h2>I tuoi pagamenti</h2>${elenco || '<p class="vuoto">Nessun pagamento.</p>'}`;
}

function vistaSettimana(turni) {
  const d = gruppo(), oggi = chiaveData(new Date());
  const giorni = Array.from({ length: 7 }, (_, i) => new Date(lunedi.getFullYear(), lunedi.getMonth(), lunedi.getDate() + i, 12));
  const corto = x => x.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
  const pasto = (data, p, nome) => {
    const chi = chiPulisce(d, data, p);
    if (turni) return `<div class="pasto"><div class="riga"><div class="cresce"><h3>${nome}${d.turni?.[data]?.[p]?.[stato.me.id] ? ' <span class="etichetta piena">tocca a te</span>' : ''}</h3>${chi ? `<div class="addetti">${chi}</div>` : '<span class="tenue">Nessuno assegnato</span>'}</div>
      ${pulsante('turno', 'Assegna', 'chiaro piccolo', data + ':' + p)}</div></div>`;
    const piatti = voci(d.piatti?.[data]?.[p]).sort((a, b) => a[1].quando - b[1].quando).map(([id, x]) => `<div class="riga">${avatar(membro(x.da).avatar)}
      <div class="cresce">${pulisci(x.nome)}</div>${pulsante('togliPiatto', '✕', 'rosso piccolo', `${data}:${p}:${id}`)}</div>`).join('');
    return `<div class="pasto"><h3>${nome}</h3>${piatti}
      <div class="aggiungi"><input id="piatto-${data}-${p}" maxlength="60" placeholder="Aggiungi un piatto">${pulsante('aggiungiPiatto', '+', '', data + ':' + p)}</div>
      ${chi ? `<div class="addetti tenue">🧽 ${chi}</div>` : ''}</div>`;
  };
  const scheda = k => `<div class="scheda ${k === oggi ? 'oggi' : ''}">`;
  const navSettimana = `<div class="settimana">${pulsante('settimana', '‹', 'chiaro', '-7')}<strong>${corto(giorni[0])} – ${corto(giorni[6])}</strong>${pulsante('settimana', '›', 'chiaro', '7')}</div>`;
  const modi = `<h2 class="titolo-sezione">${turni ? 'Turni pulizie' : 'Pasti'}</h2><div class="modi">${[['giorno', 'Giorno'], ['settimana', 'Settimana']].map(([id, nome]) => pulsante('modoPasti', nome, id === modoPasti ? 'attiva' : '', id)).join('')}</div>`;
  if (modoPasti === 'giorno') {
    const k = chiaveData(giorno);
    return `${modi}<div class="settimana">${pulsante('altroGiorno', '‹', 'chiaro', '-1')}
        <strong>${giorno.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}${k === oggi ? '<span class="etichetta piena">oggi</span>' : ''}</strong>
        ${pulsante('altroGiorno', '›', 'chiaro', '1')}</div>
      ${scheda(k)}${pasto(k, 'pranzo', 'Pranzo')}${pasto(k, 'cena', 'Cena')}</div>`;
  }
  const nomi = (k, p) => (turni ? chiPulisce(d, k, p)
    : voci(d.piatti?.[k]?.[p]).sort((a, b) => a[1].quando - b[1].quando).map(([, x]) => `<span>${pulisci(x.nome)}</span>`).join('')) || '<span class="tenue">–</span>';
  return `${modi}${navSettimana}<table class="calendario${turni ? ' turni' : ''}"><thead><tr><th></th><th>Pranzo</th><th>Cena</th></tr></thead><tbody>
      ${giorni.map(g => { const k = chiaveData(g); return `<tr class="${k === oggi ? 'adesso' : ''}" data-azione="apriGiorno" data-id="${k}">
        <th>${g.toLocaleDateString('it-IT', { weekday: 'short' })}<strong>${g.getDate()}</strong></th><td>${nomi(k, 'pranzo')}</td><td>${nomi(k, 'cena')}</td></tr>`; }).join('')}</tbody></table>
      <p class="tenue suggerimento">Tocca un giorno per ${turni ? 'assegnare i turni' : 'aggiungere o togliere piatti'}.</p>`;
}

// ---------- azioni ----------
// prima lettera maiuscola, il resto minuscolo
const maiuscola = n => n.charAt(0).toLocaleUpperCase('it') + n.slice(1).toLocaleLowerCase('it');
const io = () => ({ nome: stato.me.nome, avatar: stato.me.avatar });
function entra(id) { gid = id; vista = 'gruppo'; scheda = 'spesa'; vaiAOggi(); disegna(); window.scrollTo(0, 0); aggiorna(); }

function vaiAOggi() { modoPasti = 'giorno'; giorno = new Date(); lunedi = inizioSettimana(giorno); }
function vaiAlGiorno(g) { modoPasti = 'giorno'; giorno = g; lunedi = inizioSettimana(g); }

const azioni = {
  chiudi,
  home() { vista = 'home'; disegna(); },
  profilo() { avatarScelto = stato.me.avatar; vista = 'profilo'; disegna(); },
  scegliAvatar(a) { avatarScelto = unisci({ ...parti(avatarScelto), animale: a }); disegna(); },
  accessorio(v) { const [cappello, occhiali] = v.split(':').map(Number); avatarScelto = unisci({ ...parti(avatarScelto), cappello, occhiali }); disegna(); },
  caso() {
    const n = lista => lista[Math.floor(Math.random() * lista.length)];
    const [cappello, occhiali] = n([...CAPPELLI.map((_, i) => [i, 0]), ...OCCHIALI_SCELTA.map(o => [0, o])]);
    avatarScelto = unisci({ animale: n(Object.keys(AVATAR)), cappello, occhiali, colore: coloreACaso() });
    disegna();
  },
  salvaProfilo() {
    const nome = maiuscola($('#nomeProfilo').value.trim());
    if (!nome) return avviso('Scrivi il tuo nome');
    stato.me = { id: stato.me?.id || nuovoId(), nome, avatar: avatarScelto };
    Object.keys(stato.gruppi).forEach(g => scrivi(g, 'membri/' + stato.me.id, io()));
    salva(); vista = 'home'; disegna();
  },
  apri: entra,
  scheda(s) { scheda = s; vaiAOggi(); disegna(); window.scrollTo(0, 0); },
  nuova() { apri(`<label for="nomeLista">Nome della lista</label><input id="nomeLista" maxlength="30" placeholder="es. Casa">${pulsante('creaLista', 'Crea', 'largo')}`); },
  creaLista() {
    const nome = $('#nomeLista').value.trim();
    if (!nome) return avviso('Scrivi un nome');
    const id = stato.me.id + nuovoId(8), dati = { nome, membri: { [stato.me.id]: io() } };
    stato.gruppi[id] = { db: stato.db, dati };
    if (stato.db) stato.coda.push({ db: stato.db, gid: id, percorso: '', valore: JSON.parse(JSON.stringify(dati)) });
    salva(); invia(); chiudi(); entra(id);
  },
  unisciti() { apri(`<label for="codice">Incolla il codice (o tutto il messaggio ricevuto)</label><textarea id="codice" rows="4"></textarea>${pulsante('entraCodice', 'Entra', 'largo')}`); },
  async entraCodice() {
    const o = leggiCodice($('#codice').value);
    if (!o) return avviso('Codice non valido');
    try {
      const dati = await richiesta(indirizzo(o.d, o.g));
      if (!dati || !dati.nome) return avviso('Lista non trovata');
      stato.gruppi[o.g] = { db: o.d, dati };
      if (!stato.db) stato.db = o.d;
      scrivi(o.g, 'membri/' + stato.me.id, io());
      chiudi(); entra(o.g);
    } catch (e) { avviso('Non riesco a collegarmi, controlla internet'); }
  },
  rinomina() {
    apri(`<label for="nuovoNome">Nome della lista</label><input id="nuovoNome" maxlength="30" value="${pulisci(gruppo().nome)}">${pulsante('salvaNome', 'Salva', 'largo')}`);
  },
  salvaNome() {
    const nome = $('#nuovoNome').value.trim();
    if (!nome) return avviso('Scrivi un nome');
    if (puoRinominare()) scrivi(gid, 'nome', nome);
    chiudi();
  },
  invita() {
    const g = stato.gruppi[gid];
    if (!g.db) {
      if (!stato.db) return avviso('Per condividere, entra prima in una lista con un codice invito');
      g.db = stato.db; // la lista locale viene caricata online
      stato.coda.push({ db: g.db, gid, percorso: '', valore: JSON.parse(JSON.stringify(g.dati)) });
      salva(); invia();
    }
    apri(`<h2>Invita in "${pulisci(g.dati.nome)}"</h2><p class="tenue">Manda questo codice solo a chi vuoi nella lista.</p>
      <textarea id="codiceInvito" rows="5" readonly>${creaCodice(gid)}</textarea>${pulsante('condividi', 'Condividi invito', 'largo')}`);
  },
  condividi() {
    const testo = `Unisciti alla mia spesa! 🛒\nCopia TUTTO questo messaggio e incollalo in Spesa Comune, su "Ho un codice invito".\n\n${creaCodice(gid)}`;
    if (window.Android) window.Android.condividi(testo);
    else if (navigator.share) navigator.share({ text: testo }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(testo).then(() => avviso('Copiato'));
  },
  esci() {
    if (!confirm('Vuoi uscire da questa lista?')) return;
    scrivi(gid, 'ex/' + stato.me.id, io()); // così il nome resta nei vecchi pagamenti
    scrivi(gid, 'membri/' + stato.me.id, null);
    delete stato.gruppi[gid]; salva(); azioni.home();
  },
  aggiungiSpesa() {
    const campo = $('#ingrediente'), nome = campo.value.trim();
    if (!nome) return;
    campo.value = '';
    scrivi(gid, 'spesa/' + nuovoId(), { nome, da: stato.me.id, quando: Date.now() });
  },
  compra(id) { scrivi(gid, `spesa/${id}/comprato`, gruppo().spesa[id].comprato ? null : stato.me.id); },
  togliSpesa(id) { scrivi(gid, 'spesa/' + id, null); },
  nuovoPagamento() {
    const membri = voci(gruppo().membri);
    apri(`<h2>Nuovo pagamento</h2><label for="titoloPag">Per cosa?</label><input id="titoloPag" maxlength="50" placeholder="es. Spesa di sabato">
      <label for="importoPag">Importo totale (€)</label><input id="importoPag" inputmode="decimal" placeholder="0,00">
      <label for="pagante">Chi ha pagato</label><select id="pagante">${membri.map(([id, m]) => `<option value="${pulisci(id)}" ${id === stato.me.id ? 'selected' : ''}>${pulisci(m.nome)}</option>`).join('')}</select>
      <label>Diviso tra</label>${membri.map(([id, m]) => `<label class="scelta"><input type="checkbox" name="incluso" value="${pulisci(id)}" checked>${avatar(m.avatar)} ${pulisci(m.nome)}</label>`).join('')}
      ${pulsante('creaPagamento', 'Dividi', 'largo')}`);
  },
  creaPagamento() {
    const titolo = $('#titoloPag').value.trim(), testo = $('#importoPag').value.trim().replace(',', '.');
    const chi = [...finestra.querySelectorAll('[name=incluso]:checked')].map(i => i.value);
    if (!titolo || !/^\d{1,6}(\.\d{1,2})?$/.test(testo) || !+testo) return avviso('Controlla descrizione e importo');
    if (!chi.length) return avviso('Scegli almeno una persona');
    const cent = Math.round(+testo * 100), base = Math.floor(cent / chi.length), resto = cent % chi.length, quote = {};
    chi.forEach((id, i) => quote[id] = base + (i < resto ? 1 : 0)); // i centesimi che avanzano vanno ai primi
    scrivi(gid, 'pagamenti/' + nuovoId(), { titolo, cent, pagante: $('#pagante').value, quote, quando: Date.now() });
    chiudi();
  },
  salda(v) {
    const [id, chi] = v.split(':'), p = gruppo().pagamenti[id];
    if (p.saldati?.[chi]) return scrivi(gid, `pagamenti/${id}/saldati/${chi}`, null);
    const quote = compensazioni().coppie[[chi, p.pagante].sort().join('|')] || [];
    if (!quote.some(x => x.chi !== chi)) return scrivi(gid, `pagamenti/${id}/saldati/${chi}`, true);
    // c'è una compensazione: si chiudono insieme tutti i conti tra i due
    const netto = quote.reduce((t, x) => t + (x.chi === chi ? x.q : -x.q), 0);
    if (confirm(`${membro(chi).nome} ha dato a ${membro(p.pagante).nome} i ${euro(netto)} che restavano? Tutti i conti tra loro risulteranno saldati.`))
      quote.forEach(x => scrivi(gid, `pagamenti/${x.id}/saldati/${x.chi}`, true));
  },
  saldaTutto(chi) {
    const c = conti()[chi];
    if (c && confirm(`I conti tra te e ${membro(chi).nome} sono stati saldati?`)) c.quote.forEach(q => scrivi(gid, q, true));
  },
  togliPagamento(id) { if (gruppo().pagamenti[id]?.pagante === stato.me.id && confirm('Eliminare questo pagamento per tutti?')) scrivi(gid, 'pagamenti/' + id, null); },
  settimana(n) { lunedi = new Date(lunedi.getFullYear(), lunedi.getMonth(), lunedi.getDate() + Number(n), 12); disegna(); },
  modoPasti(m) { if (m === 'giorno') vaiAOggi(); else modoPasti = m; disegna(); },
  altroGiorno(n) { vaiAlGiorno(new Date(giorno.getFullYear(), giorno.getMonth(), giorno.getDate() + Number(n), 12)); disegna(); },
  apriGiorno(k) { vaiAlGiorno(new Date(k + 'T12:00')); disegna(); window.scrollTo(0, 0); },
  aggiungiPiatto(v) {
    const [data, p] = v.split(':'), campo = document.getElementById(`piatto-${data}-${p}`), nome = campo.value.trim();
    if (!nome) return;
    campo.value = '';
    scrivi(gid, `piatti/${data}/${p}/${nuovoId()}`, { nome, da: stato.me.id, quando: Date.now() });
  },
  togliPiatto(v) { const [data, p, id] = v.split(':'); scrivi(gid, `piatti/${data}/${p}/${id}`, null); },
  turno(v) {
    const [data, p] = v.split(':'), scelti = gruppo().turni?.[data]?.[p] || {};
    apri(`<h2>Chi lava a ${p}?</h2>${voci(gruppo().membri).map(([id, m]) => `<label class="scelta"><input type="checkbox" name="addetto" value="${pulisci(id)}" ${scelti[id] ? 'checked' : ''}>${avatar(m.avatar)} ${pulisci(m.nome)}</label>`).join('')}
      ${pulsante('salvaTurno', 'Salva', 'largo', v)}`);
  },
  salvaTurno(v) {
    const [data, p] = v.split(':'), chi = {};
    finestra.querySelectorAll('[name=addetto]:checked').forEach(i => chi[i.value] = true);
    scrivi(gid, `turni/${data}/${p}`, Object.keys(chi).length ? chi : null);
    chiudi();
  }
};

document.addEventListener('click', async e => {
  const b = e.target.closest('[data-azione]');
  if (!b) return;
  await azioni[b.dataset.azione](b.dataset.id);
  disegna();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('.aggiungi input')) e.target.parentElement.querySelector('button').click();
});

async function aggiorna() {
  if (vista === 'gruppo') online = await scarica(gid);
  else await invia();
  if (vista !== 'profilo') disegna();
}
// tasto "indietro" di Android
function indietro() {
  if (!finestra.classList.contains('nascosto')) { chiudi(); return true; }
  if (vista !== 'home' && stato.me) { azioni.home(); return true; }
  return false;
}
setInterval(() => { if (!document.hidden) aggiorna(); }, 4000);
// sistema anche i nomi registrati prima di questa regola
if (stato.me && stato.me.nome !== maiuscola(stato.me.nome)) {
  stato.me.nome = maiuscola(stato.me.nome);
  Object.keys(stato.gruppi).forEach(g => scrivi(g, 'membri/' + stato.me.id, io()));
  salva();
}
disegna();
