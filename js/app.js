/* ==========================================================================
   Site de serviços — interações
   Depende de: config.js, catalog.js, message.js
   Igual em todos os sites de serviços; os textos vêm de config.js e catalog.js.
   ========================================================================== */
(function () {
  'use strict';

  const CFG = window.PM_CONFIG || {};
  const { SERVICES, GALLERY_EXTRA = [], SERVICE_FIELDS, COMMON_FIELDS, QUOTE = {}, UI = {} } = window.PM_CATALOG;
  const { buildMessage, whatsappUrl } = window.PM_MESSAGE;

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const serviceById = (id) => SERVICES.find((p) => p.id === id);
  const digits = String(CFG.WHATSAPP_NUMBER || '').replace(/\D/g, '');

  /* ---------------- Utilidades ---------------- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    const host = $$('dialog[open]').pop() || document.body;
    if (t.parentElement !== host) host.appendChild(t);
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
  }

  function openDialog(d) {
    if (!d.open) d.showModal();
    document.body.classList.add('lock');
  }
  function closeDialog(d) { if (d.open) d.close(); }
  $$('dialog').forEach((d) => {
    d.addEventListener('close', () => { if (!$$('dialog[open]').length) document.body.classList.remove('lock'); });
    d.addEventListener('click', (e) => {
      if (e.target === d) closeDialog(d);
      if (e.target.closest('[data-close]')) closeDialog(d);
    });
  });

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (_) { /* alternativa abaixo */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      ($$('dialog[open]').pop() || document.body).appendChild(ta);
      ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok;
    } catch (_) { return false; }
  }

  /* ---------------- Revelação suave ao rolar ---------------- */
  let io = null;
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  }
  function observeReveal(scope) {
    $$('.reveal:not(.in)', scope).forEach((el, i) => {
      if (!io) { el.classList.add('in'); return; }
      el.style.transitionDelay = `${Math.min(i % 3, 2) * 80}ms`;
      io.observe(el);
    });
  }

  /* ---------------- Cabeçalho e menu ---------------- */
  const header = $('.site-header');
  const nav = $('#menu');
  const toggle = $('.menu-toggle');
  const onScroll = () => header.classList.toggle('solid', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  function setMenu(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a, button')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------------- Contactos e WhatsApp ---------------- */
  const quickUrl = whatsappUrl(CFG.WHATSAPP_NUMBER, CFG.QUICK_MESSAGE || 'Olá!');
  $$('[data-wa-quick]').forEach((a) => { a.href = quickUrl; });
  if (!digits) console.warn(`[${CFG.BRAND_NAME || 'site'}] WHATSAPP_NUMBER não configurado em js/config.js`);

  (function renderContacts() {
    const items = [];
    items.push(`<a href="${esc(quickUrl)}" target="_blank" rel="noopener">WhatsApp${digits && CFG.WHATSAPP_DISPLAY ? ' · ' + esc(CFG.WHATSAPP_DISPLAY) : ''}</a>`);
    if (digits && CFG.SHOW_PHONE !== false && CFG.WHATSAPP_DISPLAY) items.push(`<a href="tel:+${digits}">Telefone · ${esc(CFG.WHATSAPP_DISPLAY)}</a>`);
    if (CFG.EMAIL) items.push(`<a href="mailto:${esc(CFG.EMAIL)}">${esc(CFG.EMAIL)}</a>`);
    if (CFG.INSTAGRAM_URL) items.push(`<a href="${esc(CFG.INSTAGRAM_URL)}" target="_blank" rel="noopener">Instagram</a>`);
    if (CFG.FACEBOOK_URL) items.push(`<a href="${esc(CFG.FACEBOOK_URL)}" target="_blank" rel="noopener">Facebook</a>`);
    if (CFG.LOCATION) items.push(`<span>${esc(CFG.LOCATION)}</span>`);
    if (CFG.SERVICE_AREA) items.push(`<span>${esc(CFG.SERVICE_AREA)}</span>`);
    const box = $('#footer-contact');
    if (box) box.insertAdjacentHTML('beforeend', items.join(''));
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  })();

  (function injectSchema() {
    const data = {
      '@context': 'https://schema.org',
      '@type': CFG.SCHEMA_TYPE || 'LocalBusiness',
      name: CFG.BRAND_NAME || document.title,
      description: CFG.SCHEMA_DESCRIPTION || '',
      image: (CFG.SITE_URL ? CFG.SITE_URL + '/' : '') + 'assets/img/og-image.jpg'
    };
    if (CFG.SITE_URL) data.url = CFG.SITE_URL;
    const same = [CFG.FACEBOOK_URL, CFG.INSTAGRAM_URL].filter(Boolean);
    if (same.length) data.sameAs = same;
    if (digits) data.telephone = '+' + digits;
    if (CFG.EMAIL) data.email = CFG.EMAIL;
    if (CFG.LOCATION) data.address = { '@type': 'PostalAddress', addressLocality: CFG.LOCATION, addressCountry: CFG.COUNTRY || 'PT' };
    if (CFG.SERVICE_AREA) data.areaServed = CFG.SERVICE_AREA;
    data.makesOffer = SERVICES.filter((s) => !s.custom).map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name } }));
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(data);
    document.head.appendChild(s);
  })();

  /* ---------------- Serviços ---------------- */
  function cardHTML(p) {
    const im = p.images[0];
    return `
      <article class="card reveal${p.custom ? ' is-custom' : ''}" data-id="${p.id}">
        <button class="card-media" type="button" data-detail="${p.id}" aria-label="Ver detalhes: ${esc(p.name)}">
          <img src="${im.sm}" alt="${esc(im.alt)}" loading="lazy" width="640" height="480">
          ${p.images.length > 1 ? `<span class="card-count">${p.images.length} fotos</span>` : ''}
        </button>
        <div class="card-body">
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.short)}</p>
          <div class="card-actions">
            <button class="btn ${p.custom ? 'btn-wood' : 'btn-dark'}" type="button" data-interest="${p.id}">${esc(p.custom ? (UI.cardCtaCustom || 'Descrever') : (UI.cardCta || 'Pedir orçamento'))}</button>
            <button class="link-btn" type="button" data-detail="${p.id}">Ver detalhes</button>
          </div>
        </div>
      </article>`;
  }

  const grid = $('#catalog-grid');
  grid.innerHTML = SERVICES.map(cardHTML).join('');
  observeReveal(grid);
  grid.addEventListener('click', (e) => {
    const d = e.target.closest('[data-detail]');
    const i = e.target.closest('[data-interest]');
    if (i) openQuote(i.dataset.interest);
    else if (d) openService(d.dataset.detail);
  });

  /* ---------------- Modal do serviço ---------------- */
  const pModal = $('#product-modal');
  const track = $('#pm-track');
  let pCurrent = null;

  function openService(id) {
    const p = serviceById(id);
    if (!p) return;
    pCurrent = p;
    $('#pm-cat').textContent = UI.detailsKicker || 'Serviço';
    $('#pm-title').textContent = p.name;
    $('#pm-desc').textContent = p.description;
    $('#pm-sub').textContent = UI.detailsHeading || 'O que inclui';
    $('#pm-features').innerHTML = p.features.map((f) => `<li>${esc(f)}</li>`).join('');
    $('#pm-note').textContent = UI.detailsNote || '';
    track.innerHTML = p.images.map((im, i) => `<img src="${im.src}" alt="${esc(im.alt)}" ${i ? 'loading="lazy"' : ''}>`).join('');
    track.scrollLeft = 0;
    $('.pm-nav').hidden = p.images.length < 2;
    updateCount();
    $('#pm-quote').textContent = UI.detailsCta || 'Pedir orçamento';
    openDialog(pModal);
  }
  function currentSlide() { return Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); }
  function updateCount() { if (pCurrent) $('#pm-count').textContent = `${currentSlide() + 1} / ${pCurrent.images.length}`; }
  function goSlide(i) {
    const n = pCurrent.images.length;
    track.scrollTo({ left: ((i + n) % n) * track.clientWidth, behavior: 'smooth' });
  }
  track.addEventListener('scroll', () => requestAnimationFrame(updateCount), { passive: true });
  $('#pm-prev').addEventListener('click', () => goSlide(currentSlide() - 1));
  $('#pm-next').addEventListener('click', () => goSlide(currentSlide() + 1));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goSlide(currentSlide() - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goSlide(currentSlide() + 1); }
  });
  $('#pm-quote').addEventListener('click', () => { const id = pCurrent.id; closeDialog(pModal); openQuote(id); });

  /* ---------------- Galeria ---------------- */
  const galleryItems = [];
  const seen = new Set();
  SERVICES.forEach((p) => p.images.forEach((im) => {
    if (seen.has(im.src)) return;
    seen.add(im.src);
    galleryItems.push({ ...im, caption: p.custom ? '' : p.name });
  }));
  GALLERY_EXTRA.forEach((im) => { if (!seen.has(im.src)) { seen.add(im.src); galleryItems.push(im); } });
  const gGrid = $('#gallery-grid');
  gGrid.innerHTML = galleryItems.map((g, i) => `
    <button type="button" class="reveal" data-lb="${i}" aria-label="Ampliar: ${esc(g.alt)}">
      <img src="${g.sm}" alt="${esc(g.alt)}" loading="lazy">
      ${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}
    </button>`).join('');
  observeReveal(gGrid);

  /* Lightbox */
  const lb = $('#lightbox');
  let lbIndex = 0;
  function showLb(i) {
    lbIndex = (i + galleryItems.length) % galleryItems.length;
    const g = galleryItems[lbIndex];
    const im = $('#lb-img');
    im.src = g.src; im.alt = g.alt;
    $('#lb-cap').textContent = `${g.caption || g.alt} — ${lbIndex + 1} de ${galleryItems.length}`;
  }
  gGrid.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lb]'); if (!b) return;
    showLb(Number(b.dataset.lb)); openDialog(lb);
  });
  $('#lb-prev').addEventListener('click', () => showLb(lbIndex - 1));
  $('#lb-next').addEventListener('click', () => showLb(lbIndex + 1));
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') showLb(lbIndex - 1);
    if (e.key === 'ArrowRight') showLb(lbIndex + 1);
  });
  let touchX = null;
  lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX; touchX = null;
    if (Math.abs(dx) > 45) showLb(lbIndex + (dx < 0 ? 1 : -1));
  });

  /* ---------------- Pedido de orçamento ---------------- */
  const qModal = $('#quote-modal');
  const form = $('#quote-form');
  const sel = $('#q-service');
  const btnNext = $('#q-next');
  const btnBack = $('#q-back');
  const btnSend = $('#q-send');
  const memory = {};
  let step = 1;
  let refFile = null;
  let refUrl = null;
  let renderedForm = undefined;

  $$('[data-step-dot]', form).forEach((d, i) => { if (QUOTE.steps && QUOTE.steps[i]) d.textContent = QUOTE.steps[i]; });
  sel.innerHTML = `<option value="">${esc(QUOTE.selectPlaceholder || 'Selecione o serviço…')}</option>` +
    SERVICES.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('');

  const current = () => serviceById(sel.value) || null;
  const serviceFields = (svc) => (svc ? SERVICE_FIELDS[svc.form] || [] : []);
  const commonFields = (svc) => (svc ? COMMON_FIELDS.filter((f) => !f.forms || f.forms.includes(svc.form)) : []);
  const visibleFields = (svc) => [...serviceFields(svc), ...commonFields(svc)];

  function fieldHTML(f) {
    const name = `x_${f.id}`;
    const mark = f.required ? ' <em>*</em>' : ' <small>(opcional)</small>';
    if (f.type === 'chips' || f.type === 'multi') {
      const t = f.type === 'chips' ? 'radio' : 'checkbox';
      return `<fieldset class="field" data-field="${f.id}"><legend>${esc(f.label)}${f.type === 'multi' ? ' <small>(pode marcar mais de uma)</small>' : ''}</legend>
        <div class="chips choice">${f.options.map((o) => `<label><input type="${t}" name="${name}" value="${esc(o)}"><span>${esc(o)}</span></label>`).join('')}</div></fieldset>`;
    }
    const id = `q-x-${f.id}`;
    let input;
    if (f.type === 'number') {
      input = `<div class="suffix"><input id="${id}" name="${name}" type="number" inputmode="numeric" min="1" max="9999" placeholder="${esc(f.placeholder || '')}">${f.suffix ? `<span>${esc(f.suffix)}</span>` : ''}</div>`;
    } else if (f.type === 'date') {
      const t = new Date(); t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
      input = `<input id="${id}" name="${name}" type="date" min="${t.toISOString().slice(0, 10)}">`;
    } else {
      input = `<input id="${id}" name="${name}" type="text" maxlength="140" placeholder="${esc(f.placeholder || '')}"${f.required ? ' required' : ''}>`;
    }
    return `<div class="field" data-field="${f.id}"><label for="${id}">${esc(f.label)}${mark}</label>${input}<p class="error" data-error-for="${id}"></p></div>`;
  }

  function readField(f) {
    const els = $$(`[name="x_${f.id}"]`, form);
    if (!els.length) return undefined;
    if (f.type === 'multi') return els.filter((e) => e.checked).map((e) => e.value);
    if (f.type === 'chips') return (els.find((e) => e.checked) || {}).value || '';
    return els[0].value;
  }
  function writeField(f, v) {
    if (v === undefined) return;
    $$(`[name="x_${f.id}"]`, form).forEach((e) => {
      if (f.type === 'multi') e.checked = Array.isArray(v) && v.includes(e.value);
      else if (f.type === 'chips') e.checked = e.value === v;
      else e.value = v || '';
    });
  }
  function saveMemory() {
    [...Object.values(SERVICE_FIELDS).flat(), ...COMMON_FIELDS].forEach((f) => {
      const v = readField(f);
      if (v !== undefined) memory[f.id] = v;
    });
  }

  function renderFields() {
    const svc = current();
    const key = svc ? svc.form : null;
    if (key === renderedForm) return;
    saveMemory();
    renderedForm = key;
    const sf = serviceFields(svc);
    const cf = commonFields(svc);
    $('#q-extras1').innerHTML = sf.length ? `<h3 class="extras-title">${esc(QUOTE.detailsTitle || 'Detalhes')} · ${esc(svc.name)}</h3>` + sf.map(fieldHTML).join('') : '';
    $('#q-extras2').innerHTML = cf.map(fieldHTML).join('');
    [...sf, ...cf].forEach((f) => writeField(f, memory[f.id]));
    renderSelected();
  }

  function renderSelected() {
    const svc = current();
    const box = $('#q-selected');
    if (!svc) { box.hidden = true; box.innerHTML = ''; return; }
    const im = svc.images[0];
    box.innerHTML = `<img src="${im.sm}" alt=""><div><b>${esc(svc.name)}</b><span>${esc(svc.short)}</span></div>`;
    box.hidden = false;
  }

  function collect() {
    const svc = current();
    const values = {};
    visibleFields(svc).forEach((f) => { values[f.id] = readField(f); });
    return {
      greeting: CFG.GREETING,
      nome: $('#q-name').value,
      serviceName: svc ? svc.name : '',
      values,
      observacoes: $('#q-obs').value,
      hasReference: !!refFile
    };
  }

  function message() {
    const svc = current();
    const titles = QUOTE.groupTitles || ['Detalhes:', 'Trajeto e data:'];
    return buildMessage(collect(), {
      intro: QUOTE.intro, heading: QUOTE.heading, serviceLabel: QUOTE.serviceLabel,
      obsTitle: QUOTE.obsTitle, refLine: QUOTE.refLine, closing: QUOTE.closing,
      groups: [{ title: titles[0], fields: serviceFields(svc) }, { title: titles[1], fields: commonFields(svc) }]
    });
  }

  function updatePreview() {
    const text = message();
    $('#q-preview').textContent = text;
    btnSend.href = whatsappUrl(CFG.WHATSAPP_NUMBER, text);
    $('#q-done-link').href = btnSend.href;
  }

  /* Validação */
  function setError(input, msg) {
    const p = $(`[data-error-for="${input.id}"]`);
    if (p) p.textContent = msg || '';
    const f = input.closest('.field');
    if (f) f.classList.toggle('invalid', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function validateStep(n) {
    let firstBad = null;
    const svc = current();
    const checkFields = (fields) => fields.filter((f) => f.required && f.type === 'text').forEach((f) => {
      const el = $(`#q-x-${f.id}`);
      if (!el) return;
      const ok = el.value.trim().length >= 2;
      setError(el, ok ? '' : 'Preencha este campo.');
      if (!ok && !firstBad) firstBad = el;
    });
    if (n === 1) {
      const ok = !!sel.value;
      setError(sel, ok ? '' : (QUOTE.selectError || 'Escolha um serviço.'));
      if (!ok) firstBad = sel;
      else checkFields(serviceFields(svc));
    }
    if (n === 2) checkFields(commonFields(svc));
    if (n === 3) {
      const nm = $('#q-name');
      const ok = nm.value.trim().length >= 2;
      setError(nm, ok ? '' : 'Indique o seu nome.');
      if (!ok) firstBad = nm;
    }
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  function goStep(n) {
    step = n;
    $$('.q-step', form).forEach((s) => { s.hidden = Number(s.dataset.step) !== n; });
    $('#q-done').hidden = true;
    $('#q-foot').hidden = false;
    $$('[data-step-dot]', form).forEach((d) => {
      const k = Number(d.dataset.stepDot);
      d.classList.toggle('active', k === n);
      d.classList.toggle('done', k < n);
      if (k === n) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
    });
    btnBack.style.visibility = n === 1 ? 'hidden' : 'visible';
    btnNext.hidden = n === 3;
    btnSend.hidden = n !== 3;
    if (n === 3) updatePreview();
    $('.q-body', form).scrollTop = 0;
  }

  btnNext.addEventListener('click', () => { if (validateStep(step)) goStep(step + 1); });
  btnBack.addEventListener('click', () => goStep(Math.max(1, step - 1)));

  btnSend.addEventListener('click', (e) => {
    if (!validateStep(1) || !validateStep(2)) { e.preventDefault(); goStep(!sel.value ? 1 : 2); validateStep(step); return; }
    if (!validateStep(3)) { e.preventDefault(); return; }
    updatePreview();
    setTimeout(() => {
      $$('.q-step', form).forEach((s) => { s.hidden = true; });
      $('#q-foot').hidden = true;
      $('#q-done-ref').hidden = !refFile;
      $('#q-done').hidden = false;
      $$('[data-step-dot]', form).forEach((d) => { d.classList.remove('active'); d.classList.add('done'); });
    }, 60);
  });

  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('input', (e) => {
    if (e.target.matches('input[type="text"], select')) setError(e.target, '');
    if (step === 3) updatePreview();
  });
  form.addEventListener('change', (e) => {
    if (e.target === sel) { setError(sel, ''); renderFields(); }
    if (step === 3) updatePreview();
  });

  /* Fotografias de referência — pré-visualização local, nada é enviado */
  const fileIn = $('#q-file');
  const uploadIdle = $('#q-upload .upload-text').innerHTML;
  fileIn.addEventListener('change', () => {
    const f = fileIn.files && fileIn.files[0];
    if (!f) return;
    if (!/^image\//.test(f.type)) { toast('Escolha um ficheiro de imagem (JPG, PNG, WEBP…).'); fileIn.value = ''; return; }
    if (refUrl) URL.revokeObjectURL(refUrl);
    refFile = f;
    refUrl = URL.createObjectURL(f);
    $('#q-ref-img').src = refUrl;
    $('#q-ref-name').textContent = f.name;
    $('#q-ref').hidden = false;
    $('#q-upload .upload-text').innerHTML = '<b>Trocar imagem</b>';
    updatePreview();
  });
  $('#q-ref-remove').addEventListener('click', () => {
    if (refUrl) URL.revokeObjectURL(refUrl);
    refFile = null; refUrl = null; fileIn.value = '';
    $('#q-ref').hidden = true;
    $('#q-upload .upload-text').innerHTML = uploadIdle;
    updatePreview();
  });

  $('#q-copy').addEventListener('click', async () => {
    const ok = await copyText(message());
    toast(ok ? 'Mensagem copiada. Cole-a na conversa do WhatsApp.' : 'Não foi possível copiar. Selecione o texto da pré-visualização.');
  });

  $('#q-config-warn').hidden = !!digits;

  function openQuote(preset) {
    if (preset && serviceById(preset)) sel.value = preset;
    else if (preset) sel.value = '';
    setError(sel, '');
    renderFields();
    goStep(1);
    openDialog(qModal);
    setTimeout(() => sel.focus({ preventScroll: true }), 50);
  }
  window.PM_openQuote = openQuote;

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-quote]');
    if (!b) return;
    e.preventDefault();
    openQuote(b.dataset.quote || null);
  });

  $$('.section-head, .about-inner, .cta-inner, .custom-inner').forEach((el) => el.classList.add('reveal'));
  observeReveal(document);
})();
