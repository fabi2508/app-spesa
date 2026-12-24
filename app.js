const $ = s => document.querySelector(s);
const testata = $('#testata'), contenuto = $('#contenuto'), schede = $('#schede'), finestra = $('#finestra');
let vista = 'home', gid = null, scheda = 'spesa', lunedi = inizioSettimana(new Date()), online = true;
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
const ICONE = {
  spesa: '<path d="M3 4h2.2l2.3 11h10.3l2.2-8H6"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
  conti: '<path d="M18 6.5a7 7 0 1 0 0 11M4 10h9.5M4 14h8"/>',
  pasti: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
  turni: '<path d="M12 3.5s6.2 6.7 6.2 11a6.2 6.2 0 0 1-12.4 0c0-4.3 6.2-11 6.2-11z"/>'
};

function disegna() {
  if (!stato.me) vista = 'profilo';
  let titolo = 'Spesa Comune', sinistra = '', destra = '', html = '';
  if (vista === 'profilo') { titolo = stato.me ? 'Il tuo profilo' : 'Crea il tuo profilo'; html = vistaProfilo(); if (stato.me) sinistra = pulsante('home', '‹'); }
  else if (vista === 'home') { destra = pulsante('profilo', avatar(stato.me.avatar)); html = vistaHome(); }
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
  schede.innerHTML = [['spesa', 'Spesa'], ['conti', 'Pagamenti'], ['pasti', 'Calendario'], ['turni', 'Turni']]
    .map(([id, nome]) => pulsante('scheda', `<svg viewBox="0 0 24 24">${ICONE[id]}</svg>${nome}`, id === scheda ? 'attiva' : '', id)).join('');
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

function vistaHome() {
  const liste = voci(stato.gruppi).map(([id, g]) => `<div class="scheda riga">
      <div class="cresce"><h3>${pulisci(g.dati.nome)}</h3><div class="pila">${voci(g.dati.membri).slice(0, 5).map(([, m]) => avatar(m.avatar)).join('')}</div>
      <span class="tenue">${voci(g.dati.membri).length === 1 ? '1 persona' : voci(g.dati.membri).length + ' persone'}${g.db ? '' : ' · solo su questo telefono'}</span></div>
      ${pulsante('apri', 'Apri', '', id)}</div>`).join('');
  return `<div class="anteprima">${avatar(stato.me.avatar)}<h2>Ciao ${pulisci(stato.me.nome)}!</h2></div>${liste || '<p class="vuoto">Non hai ancora nessuna lista.</p>'}
    ${pulsante('nuova', '+ Nuova lista', 'largo')}${pulsante('unisciti', 'Ho un codice invito', 'chiaro largo')}`;
}

function vistaSpesa() {
  const d = gruppo();
  const riga = ([id, x]) => `<div class="riga ${x.comprato ? 'comprato' : ''}">
    ${pulsante('compra', x.comprato ? '✓' : '', 'spunta' + (x.comprato ? ' fatta' : ''), id)}
    <div class="cresce"><div class="nome">${pulisci(x.nome)}</div><div class="autore tenue">${avatar(membro(x.da).avatar)} ${pulisci(membro(x.da).nome)}${x.comprato ? ' · preso da ' + pulisci(membro(x.comprato).nome) : ''}</div></div>
    ${pulsante('togliSpesa', '✕', 'rosso piccolo', id)}</div>`;
  const tutti = voci(d.spesa).sort((a, b) => a[1].quando - b[1].quando);
  const daFare = tutti.filter(v => !v[1].comprato), fatti = tutti.filter(v => v[1].comprato);
  return `<div class="scheda membri">${voci(d.membri).map(([, m]) => `<div class="membro">${avatar(m.avatar)}<br>${pulisci(m.nome)}</div>`).join('')}</div>
    <div class="aggiungi"><input id="ingrediente" maxlength="60" placeholder="Aggiungi ingrediente">${pulsante('aggiungiSpesa', '+')}</div>
    ${tutti.length ? `<div class="scheda progresso"><strong>${daFare.length ? `${fatti.length} di ${tutti.length} presi` : 'Spesa completata! 🎉'}</strong><progress max="${tutti.length}" value="${fatti.length}"></progress></div>` : ''}
    <h2>Da comprare (${daFare.length})</h2><div class="scheda">${daFare.map(riga).join('') || '<p class="vuoto">Niente da comprare.</p>'}</div>
    ${fatti.length ? `<h2>Comprati</h2><div class="scheda">${fatti.map(riga).join('')}</div>` : ''}
    ${pulsante('esci', 'Esci da questa lista', 'rosso largo')}`;
}

// Quote aperte tra ogni coppia di persone. Quelle nei due sensi si sottraggono:
// "coperto" dice quanto di ogni quota è già compensato (prima le più vecchie)
function compensazioni() {
  const coppie = {}, coperto = {};
  voci(gruppo().pagamenti).sort((a, b) => a[1].quando - b[1].quando).forEach(([id, p]) => voci(p.quote).forEach(([chi, q]) => {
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
function conti() {
  const totali = {};
  Object.values(compensazioni().coppie).forEach(quote => quote.forEach(x => {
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
  const bilancio = voci(conti()).map(([chi, c]) => {
    const nome = pulisci(membro(chi).nome), netto = c.tiDeve - c.devi;
    const frase = netto > 0 ? `<strong>${nome}</strong> deve dare a te` : netto < 0 ? `Devi dare a <strong>${nome}</strong>` : `Tu e <strong>${nome}</strong> siete pari`;
    const dettaglio = c.tiDeve && c.devi ? `<div class="tenue">${nome} ti deve ${euro(c.tiDeve)}, tu devi ${euro(c.devi)}: si sottraggono</div>` : '';
    return `<div class="riga">${avatar(membro(chi).avatar)}<div class="cresce">${frase}${dettaglio}</div><span class="importo ${netto > 0 ? 'entrata' : netto < 0 ? 'uscita' : ''}">${euro(Math.abs(netto))}</span></div>
      ${pulsante('saldaTutto', 'Segna tutto come saldato', 'chiaro piccolo largo', chi)}`;
  }).join('');
  const { coperto } = compensazioni();
  const elenco = pagamenti.map(([id, p]) => `<div class="scheda"><div class="riga"><div class="cresce"><h3>${pulisci(p.titolo)}</h3>
    <span class="tenue">ha pagato ${pulisci(membro(p.pagante).nome)}</span></div><span class="importo">${euro(p.cent)}</span></div>
    ${voci(p.quote).sort((a, b) => (b[0] === p.pagante) - (a[0] === p.pagante)).map(([chi, q]) => `<div class="riga">${avatar(membro(chi).avatar)}<div class="cresce">${pulisci(membro(chi).nome)} · ${euro(q)}</div>
      ${statoQuota(id, p, chi, q, coperto)}</div>`).join('')}
    ${p.pagante === stato.me.id ? pulsante('togliPagamento', 'Elimina', 'rosso piccolo largo', id) : ''}</div>`).join('');
  return `<div class="scheda"><h3>Il tuo bilancio</h3>${bilancio || '<p class="tenue">Sei in pari.</p>'}</div>
    ${pulsante('nuovoPagamento', '+ Apri un pagamento', 'largo')}<h2>I tuoi pagamenti</h2>${elenco || '<p class="vuoto">Nessun pagamento.</p>'}`;
}

function vistaSettimana(turni) {
  const d = gruppo(), oggi = chiaveData(new Date());
  const giorni = Array.from({ length: 7 }, (_, i) => new Date(lunedi.getFullYear(), lunedi.getMonth(), lunedi.getDate() + i, 12));
  const corto = x => x.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
  const addetti = (data, pasto) => Object.keys(d.turni?.[data]?.[pasto] || {})
    .map(id => `${avatar(membro(id).avatar)} ${pulisci(membro(id).nome)}`).join(' &nbsp; ');
  const pasto = (data, p, nome) => {
    const chi = addetti(data, p);
    if (turni) return `<div class="pasto"><div class="riga"><div class="cresce"><h3>${nome}</h3>${chi || '<span class="tenue">Nessuno assegnato</span>'}</div>
      ${pulsante('turno', 'Assegna', 'chiaro piccolo', data + ':' + p)}</div></div>`;
    const piatti = voci(d.piatti?.[data]?.[p]).sort((a, b) => a[1].quando - b[1].quando).map(([id, x]) => `<div class="riga">${avatar(membro(x.da).avatar)}
      <div class="cresce">${pulisci(x.nome)}</div>${pulsante('togliPiatto', '✕', 'rosso piccolo', `${data}:${p}:${id}`)}</div>`).join('');
    return `<div class="pasto"><h3>${nome}</h3>${piatti}
      <div class="aggiungi"><input id="piatto-${data}-${p}" maxlength="60" placeholder="Aggiungi un piatto">${pulsante('aggiungiPiatto', '+', '', data + ':' + p)}</div>
      ${chi ? `<p class="tenue">🧽 ${chi}</p>` : ''}</div>`;
  };
  return `<div class="settimana">${pulsante('settimana', '‹', 'chiaro', '-7')}<strong>${corto(giorni[0])} – ${corto(giorni[6])}</strong>${pulsante('settimana', '›', 'chiaro', '7')}</div>
    ${giorni.map(g => { const k = chiaveData(g); return `<div class="scheda ${k === oggi ? 'oggi' : ''}">
      <h2>${g.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>${pasto(k, 'pranzo', 'Pranzo')}${pasto(k, 'cena', 'Cena')}</div>`; }).join('')}`;
}

// ---------- azioni ----------
const io = () => ({ nome: stato.me.nome, avatar: stato.me.avatar });
function entra(id) { gid = id; vista = 'gruppo'; scheda = 'spesa'; lunedi = inizioSettimana(new Date()); disegna(); window.scrollTo(0, 0); aggiorna(); }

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
    const nome = $('#nomeProfilo').value.trim();
    if (!nome) return avviso('Scrivi il tuo nome');
    stato.me = { id: stato.me?.id || nuovoId(), nome, avatar: avatarScelto };
    Object.keys(stato.gruppi).forEach(g => scrivi(g, 'membri/' + stato.me.id, io()));
    salva(); vista = 'home'; disegna();
  },
  apri: entra,
  scheda(s) { scheda = s; disegna(); window.scrollTo(0, 0); },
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
disegna();
