/* Sito matrimonio Benedetta & Giuseppe · v4 online */
'use strict';

/* ============ DA COMPILARE IN SEGUITO ============ */

// 1) FOTO. Copia le immagini in assets/foto/ e scrivile qui, nell'ordine voluto.
//    La prima è il riquadro grande (meglio una foto verticale).
//    Esempio: { src: 'assets/foto/01.jpg', alt: 'Benedetta e Giuseppe sulla spiaggia' },
const FOTO = [
  // (vuoto: restano i segnaposto "foto in arrivo")
];

// 2) RSVP. Il modulo è disattivato: al suo posto c'è un avviso con i nostri numeri (vedi index.html, sezione #rsvp).
//    Per riattivarlo: RSVP_MODULO_ATTIVO = true, togliere <template> attorno al modulo in index.html e togliere l'avviso.
//    RSVP_ENDPOINT: indirizzo del servizio che riceve i dati (per esempio Google Forms). Se resta vuoto, il modulo
//    avvisa l'ospite che la risposta non è stata inviata.
//    NB: i nomi dei campi (nome, presenza, persone, note, contatto) vanno poi adattati a quelli del servizio.
const RSVP_MODULO_ATTIVO = false;
const RSVP_ENDPOINT = '';

// 3) DOVE SONO GLI SPOSI? Link di Google Maps alla posizione in tempo reale ("fino a quando la disattivi"),
//    creato dal telefono di un testimone. Incollare il link tra le virgolette, per esempio:
//    const DOVE_SONO_LINK = "https://maps.app.goo.gl/XXXXXXXX";
//    Il riquadro compare da solo il 24 aprile 2027, dalle 08:00 alle 06:00 del 25 aprile (ora di Roma), solo se il link c'è.
//    Per vederlo in anteprima in qualsiasi momento: aggiungere ?dovesono all'indirizzo del sito.
const DOVE_SONO_LINK = "";

/* ================================================== */

document.documentElement.classList.add('js');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---- varianti da confrontare: ?angolo=mono|nomi|nessuno  ?hero=normale|piccolo  ?piede=cognomi|senza|completo ---- */
(function () {
  const q = new URLSearchParams(location.search);
  ['angolo', 'hero', 'piede'].forEach(k => { if (q.get(k)) document.body.dataset[k] = q.get(k); });
})();

/* ---- testata e menu ---- */
const testata = $('#testata'), menuBtn = $('#menuBtn'), menu = $('#menu');
const onScroll = () => testata.classList.toggle('scrolled', window.scrollY > window.innerHeight * 0.55);
onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
function setMenu(open) {
  menu.classList.toggle('aperto', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
  if (open) testata.classList.add('scrolled');
  else onScroll();
}
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('aperto')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
document.addEventListener('click', e => { if (!e.target.closest('#testata')) setMenu(false); });

/* ---- comparsa dolce ---- */
const rivela = $$('.rivela');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  rivela.forEach(el => io.observe(el));
} else rivela.forEach(el => el.classList.add('visto'));

/* ---- conto alla rovescia (cerimonia: 24 aprile 2027, 11:30, ora di Roma = +02:00) ---- */
const quando = new Date('2027-04-24T11:30:00+02:00');
const conto = $('#conto');
(function aggiornaConto() {
  const ms = quando - Date.now();
  if (ms > 24 * 3600e3) {
    const g = Math.ceil(ms / 86400e3);
    conto.textContent = g === 1 ? 'manca un giorno' : `mancano ${g} giorni`;
  } else if (ms > -12 * 3600e3) conto.textContent = 'è il grande giorno';
  else conto.textContent = 'grazie di aver festeggiato con noi';
})();

/* ---- "Aggiungi al calendario" (file .ics generato qui, nessun servizio esterno) ---- */
$$('.js-ics').forEach(btn => btn.addEventListener('click', e => {
  e.preventDefault();
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Benedetta e Giuseppe//Matrimonio//IT', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', 'UID:matrimonio-benedetta-giuseppe-20270424@sito',
    'DTSTAMP:20261210T000000Z',
    'DTSTART;TZID=Europe/Rome:20270424T110000',
    'SUMMARY:Matrimonio di Benedetta e Giuseppe',
    'LOCATION:Cattedrale di San Lorenzo Maiorano\\, Piazza Giovanni XXIII\\, 71043 Manfredonia (FG)',
    'DESCRIPTION:Accoglienza degli invitati alle 11:00\\, inizio della celebrazione alle 11:30. A seguire ricevimento a La Locanda del Carrubo\\, SP53 Km 4\\, Localit\u00e0 Montelci\\, 71030 Mattinata (FG).',
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = 'matrimonio-benedetta-giuseppe.ics';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}));

/* ---- foto: la galleria "Le nostre foto" è scritta direttamente in index.html ---- */

/* ---- regalo: copia IBAN ---- */
(function () {
  const btn = $('#copiaIban'), iban = $('#iban'), msg = $('#copiaEsito'); if (!btn) return;
  let t;
  const dire = s => { msg.textContent = s; clearTimeout(t); t = setTimeout(() => { msg.textContent = ''; }, 3500); };
  btn.addEventListener('click', async () => {
    if (iban.hasAttribute('data-segnaposto')) { dire("L'IBAN non è ancora stato inserito."); return; }
    const testo = iban.textContent.replace(/\s+/g, '');
    try { await navigator.clipboard.writeText(testo); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = testo; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (_) {} ta.remove();
      if (!ok) { dire('Non siamo riusciti a copiarlo: selezionatelo e copiatelo a mano.'); return; }
    }
    dire('IBAN copiato, grazie!');
  });
})();

/* ---- RSVP (solo se il modulo è attivo e presente nella pagina) ---- */
(function () {
  if (!RSVP_MODULO_ATTIVO) return;
  if (!$('#rsvpForm')) return;
  const form = $('#rsvpForm'), esito = $('#esito'), personeBox = $('#persone-box'), persone = $('#persone');
  const errore = (k, msg) => {
    const p = $(`[data-err="${k}"]`, form); const campo = k === 'presenza' ? null : $('#' + k);
    if (p) { p.textContent = msg || ''; p.hidden = !msg; }
    if (campo) campo.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  $$('input[name=presenza]', form).forEach(r => r.addEventListener('change', () => {
    personeBox.hidden = r.value !== 'si' || !r.checked;
    errore('presenza', '');
  }));
  $$('.stepper button', form).forEach(b => b.addEventListener('click', () => {
    const v = Math.min(10, Math.max(1, (parseInt(persone.value, 10) || 1) + Number(b.dataset.step)));
    persone.value = v;
  }));
  persone.addEventListener('change', () => { persone.value = Math.min(10, Math.max(1, parseInt(persone.value, 10) || 1)); });
  ['nome', 'contatto'].forEach(k => $('#' + k).addEventListener('input', () => errore(k, '')));

  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cuoreSvg = '<svg class="cuore" aria-hidden="true"><use href="#cuore"/></svg>';

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form).entries());
    let ok = true, primo = null;
    const bad = (k, m, el) => { errore(k, m); ok = false; primo = primo || el; };
    if (!d.nome || d.nome.trim().length < 3) bad('nome', 'Scrivi il tuo nome e cognome.', $('#nome')); else errore('nome', '');
    if (!d.presenza) bad('presenza', 'Dicci se ci sarai.', $('input[name=presenza]', form)); else errore('presenza', '');
    if (!d.contatto || d.contatto.trim().length < 5) bad('contatto', 'Lascia un telefono o una email.', $('#contatto')); else errore('contatto', '');
    if (!ok) { primo.focus(); return; }
    if (d.presenza !== 'si') d.persone = '0';

    const riepilogo = `<div class="riepilogo">
      <div><b>Nome:</b> ${esc(d.nome.trim())}</div>
      <div><b>Presenza:</b> ${d.presenza === 'si' ? 'sì, ci sarò' : 'purtroppo non posso'}</div>
      ${d.presenza === 'si' ? `<div><b>Persone:</b> ${esc(d.persone)}</div>` : ''}
      ${d.note && d.note.trim() ? `<div><b>Note:</b> ${esc(d.note.trim())}</div>` : ''}
      <div><b>Contatto:</b> ${esc(d.contatto.trim())}</div></div>`;

    if (!RSVP_ENDPOINT) {
      // Nessun servizio collegato: messaggio onesto anche per gli ospiti.
      esito.innerHTML = `${cuoreSvg}<h3>Quasi fatto</h3>
        <p>Il modulo online non è ancora attivo e la tua risposta <strong>non è stata inviata</strong>.</p>
        <p>Per ora conferma la presenza chiamandoci o scrivendoci, entro il 31 gennaio 2027. Grazie!</p>${riepilogo}
        <a class="bottone" href="#contatti">Vai ai nostri numeri</a>`;
    } else {
      try {
        // 'no-cors': la risposta non è leggibile (vale per Google Forms); un errore di rete finisce nel catch.
        await fetch(RSVP_ENDPOINT, { method: 'POST', mode: 'no-cors', body: new FormData(form) });
        esito.innerHTML = `${cuoreSvg}<h3>Grazie!</h3><p>Abbiamo ricevuto la tua risposta.</p>${riepilogo}`;
      } catch (err) {
        esito.innerHTML = `${cuoreSvg}<h3>Ops</h3><p>Non siamo riusciti a inviare la risposta. Riprova, oppure chiamaci.</p><a class="bottone" href="#contatti">Vai ai nostri numeri</a>`;
      }
    }
    form.hidden = true; esito.hidden = false;
    esito.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();

/* ---- copia negli appunti, usata da IBAN e hashtag ---- */
async function copiaTesto(testo) {
  try { await navigator.clipboard.writeText(testo); return true; }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = testo; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (_) {} ta.remove();
    return ok;
  }
}
function messaggioTemporaneo(el) {
  let t; return s => { el.textContent = s; clearTimeout(t); t = setTimeout(() => { el.textContent = ''; }, 3500); };
}

/* ---- le vostre foto: copia hashtag e album condiviso ---- */
(function () {
  const btn = $('#copiaHashtag'), tag = $('#hashtag'), msg = $('#hashtagEsito');
  if (btn) {
    const dire = messaggioTemporaneo(msg);
    btn.addEventListener('click', async () => {
      const ok = await copiaTesto(tag.textContent.trim());
      dire(ok ? 'Hashtag copiato, grazie!' : 'Non siamo riusciti a copiarlo: selezionalo e copialo a mano.');
    });
  }
  const album = $('#albumBtn'), nota = $('#albumNota');
  if (album) album.addEventListener('click', e => {
    if (album.hasAttribute('data-segnaposto') || album.getAttribute('href') === '#') { e.preventDefault(); if (nota) nota.hidden = false; }
  });
})();

/* ---- "Dove sono gli sposi?": visibile solo il giorno del matrimonio e solo con il link impostato ---- */
(function () {
  const box = $('#doveSono'); if (!box) return;
  const link = DOVE_SONO_LINK.trim();
  const linkValido = /^https:\/\//i.test(link);
  const anteprima = new URLSearchParams(location.search).has('dovesono');
  // Istante attuale letto nell'ora di Roma, qualunque sia il fuso del telefono.
  const oraRoma = () => {
    const parti = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const v = t => parti.find(x => x.type === t).value;
    return `${v('year')}-${v('month')}-${v('day')} ${v('hour')}:${v('minute')}`;
  };
  const nelGiorno = () => { const o = oraRoma(); return o >= '2027-04-24 08:00' && o < '2027-04-25 06:00'; };
  const a = $('#doveSonoLink'), nota = $('#doveSonoNota');
  if (linkValido) { a.href = link; nota.hidden = true; }
  else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); a.classList.add('dove-sono__btn--spento'); if (anteprima) nota.hidden = false; }
  const aggiorna = () => { box.hidden = !(anteprima || (linkValido && nelGiorno())); };
  aggiorna();
  setInterval(aggiorna, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) aggiorna(); });
})();

/* ---- Le nostre foto: carosello scorrevole sul telefono, griglia su desktop, lightbox ---- */
(function () {
  const gal = $('#galleria'); if (!gal) return;
  const voci = $$('.foto-voce', gal);
  const lightbox = $('#lightbox');
  const grandi = voci.map(v => {
    const img = $('img', v);
    return { jpg: img.getAttribute('src').replace('_thumb', '_grande'), webp: $('source', v).getAttribute('srcset').replace('_thumb', '_grande'), alt: img.alt };
  });

  /* contatore del carosello "3 / 22" (i puntini erano troppi con 22 foto) */
  const contaCar = $('.galleria-conta');
  const corrente = () => {
    const c = gal.getBoundingClientRect().left + gal.clientWidth / 2;
    let best = 0, dist = Infinity;
    voci.forEach((v, i) => { const r = v.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - c); if (d < dist) { dist = d; best = i; } });
    return best;
  };
  const vaiA = i => {
    i = Math.max(0, Math.min(voci.length - 1, i));
    const v = voci[i];
    gal.scrollTo({ left: v.offsetLeft - (gal.clientWidth - v.clientWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  let t;
  gal.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { const c = corrente(); if (contaCar) contaCar.textContent = `${c + 1} / ${voci.length}`; }, 80); }, { passive: true });
  $$('.galleria-freccia').forEach(b => b.addEventListener('click', () => vaiA(corrente() + Number(b.dataset.dir))));

  /* desktop: "Mostra tutte le foto" / "Mostra meno foto" */
  const altro = $('#galleriaAltro');
  if (altro) altro.addEventListener('click', () => {
    const tutte = gal.classList.toggle('galleria--tutte');
    altro.setAttribute('aria-expanded', String(tutte));
    altro.textContent = tutte ? 'Mostrate meno foto' : `Mostrate tutte le foto (${voci.length})`;
    if (!tutte) $('#foto').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    else { const prima = voci.find(v => v.classList.contains('foto-voce--dodicesima')) || voci[11]; if (prima) $('.foto-btn', prima).focus({ preventScroll: true }); }
  });

  /* lightbox */
  if (!lightbox || typeof lightbox.showModal !== 'function') return;
  const img = $('#lightboxImg'), webp = $('#lightboxWebp'), conta = $('#lightboxConta');
  let idx = 0, opener = null;
  const mostra = i => {
    idx = (i + grandi.length) % grandi.length;
    const f = grandi[idx];
    webp.srcset = f.webp; img.src = f.jpg; img.alt = f.alt;
    conta.textContent = `${idx + 1} / ${grandi.length}`;
  };
  $$('.foto-btn', gal).forEach(b => b.addEventListener('click', () => {
    opener = b; mostra(Number(b.dataset.i)); lightbox.showModal(); document.documentElement.classList.add('lightbox-aperto');
  }));
  $('.lightbox__chiudi', lightbox).addEventListener('click', () => lightbox.close());
  $('.lightbox__freccia--prec', lightbox).addEventListener('click', () => mostra(idx - 1));
  $('.lightbox__freccia--succ', lightbox).addEventListener('click', () => mostra(idx + 1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox || e.target.classList.contains('lightbox__figura')) lightbox.close(); });
  lightbox.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); mostra(idx + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); mostra(idx - 1); }
  });
  let x0 = null;
  lightbox.addEventListener('touchstart', e => { x0 = e.changedTouches[0].clientX; }, { passive: true });
  lightbox.addEventListener('touchend', e => {
    if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 45) mostra(idx + (dx < 0 ? 1 : -1));
  }, { passive: true });
  lightbox.addEventListener('close', () => { document.documentElement.classList.remove('lightbox-aperto'); if (opener) opener.focus({ preventScroll: true }); });
})();

/* ---- le vostre foto: cartella condivisa Google Drive ---- */
// 4) CARTELLA DEGLI INVITATI. Link della cartella Google Drive dove gli invitati caricano foto e video.
//    Finché è vuoto, i pulsanti restano spenti e compare «La cartella sarà attiva a breve».
//    Lo stesso link va scritto nel file _redirects (riga /foto), così il QR stampato sui tavoli porta alla cartella.
const ALBUM_LINK = "https://drive.google.com/drive/folders/1S2662Us-ZpWRVnQF2Up8XFPaiaV5idZD";
(function () {
  const link = ALBUM_LINK.trim();
  const attivo = /^https:\/\//i.test(link);
  document.querySelectorAll('[data-album]').forEach(a => {
    if (attivo) { a.href = link; a.removeAttribute('aria-disabled'); a.removeAttribute('aria-describedby'); }
    else { a.href = '#'; a.setAttribute('aria-disabled', 'true'); a.addEventListener('click', e => e.preventDefault()); }
  });
  const nota = document.getElementById('albumNota');
  if (nota) nota.hidden = attivo;
})();
