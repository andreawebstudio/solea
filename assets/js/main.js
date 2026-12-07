/* =========================================================================
   SOLEA PILATES STUDIO — interazioni e moduli dinamici
   ========================================================================= */
(function () {
  "use strict";

  const CFG = window.SOLEA_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("js");

  /* -----------------------------------------------------------------------
     Dati dimostrativi: SOLO in sviluppo locale (localhost/file) con ?demo=1
     ----------------------------------------------------------------------- */
  const isDevHost = ["localhost", "127.0.0.1", "[::1]", ""].includes(location.hostname) || location.hostname.endsWith(".localhost") || location.hostname.endsWith(".test");
  const DEMO = isDevHost && new URLSearchParams(location.search).has("demo");

  function demoSchedule() {
    const out = [];
    const start = startOfWeek(new Date());
    const plan = [
      ["07:30", "reformer", 50, "Tutti i livelli", 5, 3],
      ["09:30", "matwork", 55, "Principianti", 12, 12],
      ["18:30", "reformer", 50, "Intermedio", 5, 5],
      ["19:45", "yoga", 60, "Tutti i livelli", 14, 6]
    ];
    for (let d = 0; d < 14; d++) {
      if (d % 7 === 6) continue;
      const date = addDays(start, d);
      plan.forEach((p, i) => {
        if ((d + i) % 3 === 2) return;
        out.push({ id: `demo-${d}-${i}`, date: isoDate(date), time: p[0], courseId: p[1], teacher: "Insegnante (demo)", durationMin: p[2], level: p[3], capacity: p[4], booked: p[5] });
      });
    }
    return out;
  }
  const demoPricing = [
    { name: "Formula demo A", type: "Lezione singola", price: "€ 00", lessons: "1 lezione", disciplines: ["reformer"], validity: "—", conditions: "Dato dimostrativo, non pubblicare.", cta: null },
    { name: "Formula demo B", type: "Pacchetto", price: "€ 00", lessons: "10 lezioni", disciplines: ["reformer", "matwork"], validity: "—", conditions: "Dato dimostrativo, non pubblicare.", cta: null }
  ];

  const schedule = (CFG.schedule && CFG.schedule.length) ? CFG.schedule : (DEMO ? demoSchedule() : []);
  const pricing = (CFG.pricing && CFG.pricing.length) ? CFG.pricing : (DEMO ? demoPricing : []);
  const usingDemo = DEMO && !(CFG.schedule && CFG.schedule.length);
  const usingDemoPricing = DEMO && !(CFG.pricing && CFG.pricing.length);
  const isOperational = CFG.status === "operativo";
  const booking = CFG.booking || {};
  const bookingActive = !!booking.active && ((booking.mode === "external" && booking.externalUrl) || (booking.mode === "internal" && booking.apiBase));

  /* ---------- Date helpers ---------- */
  function startOfWeek(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const day = (x.getDay() + 6) % 7; x.setDate(x.getDate() - day); return x; }
  function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function isoDate(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
  function parseISO(s) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
  const fmtFull = new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const fmtShortDay = new Intl.DateTimeFormat("it-IT", { weekday: "short" });
  const fmtDayMonth = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long" });
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- Year ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Opening state ---------- */
  if (isOperational) $$("[data-opening-badge]").forEach((el) => (el.hidden = true));

  /* ---------- Favicon from original logo (S monogram area) ---------- */
  (function favicon() {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement("canvas"); c.width = c.height = 64;
        const x = c.getContext("2d");
        x.fillStyle = "#F1EADA"; x.fillRect(0, 0, 64, 64);
        const s = img.naturalWidth / 2000;
        const sx = 130 * s, sy = 545 * s, sw = 470 * s, sh = 765 * s;
        const h = 58, w = h * (sw / sh);
        x.globalCompositeOperation = "multiply";
        x.drawImage(img, sx, sy, sw, sh, (64 - w) / 2, 3, w, h);
        $("#favicon").href = c.toDataURL("image/png");
      } catch (e) { /* lascia il favicon di base */ }
    };
    img.src = "assets/img/solea-logo-original.webp";
  })();

  /* ---------- Sticky header + mobile menu ---------- */
  const header = $(".site-header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const toggle = $(".menu-toggle");
  const menu = $("#mobile-menu");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Chiudi il menu" : "Apri il menu");
    menu.hidden = !open;
    document.body.classList.toggle("menu-open", open);
    if (open) { const first = $("a", menu); first && first.focus(); }
  }
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); }
  });
  window.matchMedia("(min-width: 1180px)").addEventListener("change", (m) => { if (m.matches) setMenu(false); });

  /* ---------- Active nav link ---------- */
  const navLinks = $$(".main-nav a");
  const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) navLinks.forEach((a) => a.setAttribute("aria-current", a.getAttribute("href") === "#" + en.target.id ? "true" : "false"));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => io.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if (!reduceMotion && "IntersectionObserver" in window) {
    const ro = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-visible"); ro.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    reveals.forEach((el) => ro.observe(el));
  } else reveals.forEach((el) => el.classList.add("is-visible"));

  /* ---------- FAQ accordion ---------- */
  $$("[data-faq] .faq-item").forEach((item) => {
    const btn = $("button", item);
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      item.classList.toggle("is-open", open);
    });
  });

  /* ---------- Extra teachers ---------- */
  (function teachers() {
    const list = $("[data-team-list]");
    (CFG.extraTeachers || []).filter((t) => t && t.name && t.photo && t.bio && t.bio.length).forEach((t) => {
      const el = document.createElement("article");
      el.className = "teacher reveal is-visible";
      el.innerHTML = `
        <div class="teacher-photo"><img src="${esc(t.photo)}" alt="${esc(t.photoAlt || "Ritratto di " + t.name)}" loading="lazy" width="800" height="800"></div>
        <div class="teacher-text">
          <h3>${esc(t.name)}</h3>
          ${t.role ? `<p class="teacher-role">${esc(t.role)}</p>` : ""}
          ${t.bio.map((p) => `<p>${esc(p)}</p>`).join("")}
          ${t.instagram ? `<a class="text-link" href="${esc(t.instagram)}" target="_blank" rel="noopener">Instagram<span class="sr-only"> (si apre in una nuova scheda)</span></a>` : ""}
        </div>`;
      el.style.marginTop = "4rem";
      list.parentNode.appendChild(el);
    });
  })();

  /* ---------- Calendar ---------- */
  const courseName = (id) => ((CFG.courses || []).find((c) => c.id === id) || {}).name || id;
  const courseMax = (id) => ((CFG.courses || []).find((c) => c.id === id) || {}).maxCapacity;

  function renderScheduleWaiting(root) {
    const days = ["Lu", "Ma", "Me", "Gi", "Ve", "Sa", "Do"];
    root.innerHTML = `
      <div class="waiting">
        <div class="waiting-week" aria-hidden="true">${days.map((d) => `<span>${d}</span>`).join("")}</div>
        <h3>Il calendario delle lezioni sarà disponibile prossimamente.</h3>
        <p>Stiamo preparando le attività di Solea. Seguici per scoprire tutte le novità sull'apertura e sulle prime lezioni.</p>
        <a href="#contatti" class="btn btn-primary">Ricevi informazioni</a>
      </div>`;
  }

  function bookingHref(lesson) {
    if (!bookingActive) return null;
    if (booking.mode === "external") return booking.externalUrl.replace("{id}", encodeURIComponent(lesson.id));
    return null; // modalità interna: da collegare al backend dedicato
  }

  function renderSchedule(root) {
    if (!schedule.length) return renderScheduleWaiting(root);

    const items = schedule.map((l) => {
      const max = courseMax(l.courseId);
      const capacity = max ? Math.min(Number(l.capacity) || max, max) : Number(l.capacity) || null;
      return { ...l, capacity, d: parseISO(l.date) };
    }).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const firstUpcoming = items.find((l) => l.d >= today) || items[0];
    const minWeek = startOfWeek(items[0].d);
    const maxWeek = startOfWeek(items[items.length - 1].d);
    const state = { week: startOfWeek(firstUpcoming.d), day: isoDate(firstUpcoming.d), filter: "all" };

    const filters = [["all", "Tutti i corsi"], ...(CFG.courses || []).map((c) => [c.id, c.name])];

    root.innerHTML = `
      ${usingDemo ? `<p class="demo-banner">Dati dimostrativi · visibili solo in sviluppo</p>` : ""}
      <div class="cal">
        <div class="cal-toolbar">
          <div class="cal-week">
            <button type="button" class="icon-btn" data-prev aria-label="Settimana precedente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
            <p class="cal-week-label" data-week-label aria-live="polite"></p>
            <button type="button" class="icon-btn" data-next aria-label="Settimana successiva"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
          </div>
          <div class="cal-filters" role="group" aria-label="Filtra per disciplina">
            ${filters.map(([id, label]) => `<button type="button" class="chip" data-filter="${esc(id)}" aria-pressed="${id === "all"}">${esc(label)}</button>`).join("")}
          </div>
        </div>
        <div class="cal-days" role="group" aria-label="Seleziona il giorno" data-days></div>
        <h3 class="cal-date" data-date aria-live="polite"></h3>
        <div class="cal-list" data-list></div>
      </div>`;

    const daysEl = $("[data-days]", root), listEl = $("[data-list]", root), dateEl = $("[data-date]", root);
    const prev = $("[data-prev]", root), next = $("[data-next]", root), weekLabel = $("[data-week-label]", root);

    const visible = (l) => state.filter === "all" || l.courseId === state.filter;

    function draw() {
      const weekEnd = addDays(state.week, 6);
      weekLabel.textContent = `${fmtDayMonth.format(state.week)} – ${fmtDayMonth.format(weekEnd)}`;
      prev.disabled = state.week <= minWeek;
      next.disabled = state.week >= maxWeek;

      daysEl.innerHTML = Array.from({ length: 7 }, (_, i) => {
        const d = addDays(state.week, i), iso = isoDate(d);
        const n = items.filter((l) => l.date === iso && visible(l)).length;
        return `<button type="button" class="day-btn" data-day="${iso}" aria-pressed="${iso === state.day}" aria-label="${esc(cap(fmtFull.format(d)))}, ${n === 1 ? "1 lezione" : n + " lezioni"}">
          <span class="d-name" aria-hidden="true">${esc(fmtShortDay.format(d).replace(".", ""))}</span>
          <span class="d-num" aria-hidden="true">${d.getDate()}</span>
          <span class="d-count" aria-hidden="true">${n ? n + (n === 1 ? " lez." : " lez.") : "—"}</span>
        </button>`;
      }).join("");

      dateEl.textContent = cap(fmtFull.format(parseISO(state.day)));
      const lessons = items.filter((l) => l.date === state.day && visible(l));
      if (!lessons.length) {
        listEl.innerHTML = `<p class="cal-empty">Nessuna lezione in programma per questo giorno.</p>`;
        return;
      }
      listEl.innerHTML = lessons.map((l) => {
        const spots = l.capacity != null && l.booked != null ? Math.max(0, l.capacity - l.booked) : null;
        const href = bookingHref(l);
        const spotsTxt = spots == null ? "" : spots === 0 ? "Completo" : spots === 1 ? "1 posto disponibile" : `${spots} posti disponibili`;
        const meta = [l.teacher, l.durationMin ? `${l.durationMin} min` : "", l.level].filter(Boolean).map(esc).join(" · ");
        let action;
        if (href && spots !== 0) action = `<a class="btn btn-primary" href="${esc(href)}" target="_blank" rel="noopener">Prenota<span class="sr-only"> ${esc(courseName(l.courseId))} delle ${esc(l.time)}</span></a>`;
        else if (href && spots === 0) action = `<span class="lesson-pending">Lezione al completo</span>`;
        else action = `<span class="lesson-pending">Prenotazioni in arrivo</span>`;
        return `<article class="lesson">
          <p class="lesson-time"><time datetime="${esc(l.date)}T${esc(l.time)}">${esc(l.time)}</time></p>
          <div><h4 class="lesson-title">${esc(courseName(l.courseId))}</h4><p class="lesson-meta">${meta}</p></div>
          <p class="lesson-spots ${spots ? "is-open" : ""}">${spotsTxt ? `<span class="dot" aria-hidden="true"></span>${spotsTxt}` : ""}</p>
          ${action}
        </article>`;
      }).join("");
    }

    root.addEventListener("click", (e) => {
      const day = e.target.closest("[data-day]");
      const f = e.target.closest("[data-filter]");
      if (day) { state.day = day.dataset.day; draw(); $(`[data-day="${state.day}"]`, root).focus(); }
      else if (f) {
        state.filter = f.dataset.filter;
        $$("[data-filter]", root).forEach((b) => b.setAttribute("aria-pressed", String(b === f)));
        draw();
      }
      else if (e.target.closest("[data-prev]") || e.target.closest("[data-next]")) {
        const dir = e.target.closest("[data-prev]") ? -7 : 7;
        state.week = addDays(state.week, dir);
        const firstWithLesson = Array.from({ length: 7 }, (_, i) => isoDate(addDays(state.week, i))).find((iso) => items.some((l) => l.date === iso && visible(l)));
        state.day = firstWithLesson || isoDate(state.week);
        draw();
      }
    });
    draw();
  }
  const scheduleRoot = $("[data-schedule]");
  if (scheduleRoot) renderSchedule(scheduleRoot);

  /* ---------- Dialog helper ---------- */
  let lastTrigger = null;
  function openDialog(dlg, trigger) {
    if (!dlg) return;
    lastTrigger = trigger || document.activeElement;
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    document.body.classList.add("modal-open");
    const close = $(".modal-close", dlg); close && close.focus();
  }
  function closeDialog(dlg) {
    if (!dlg) return;
    if (typeof dlg.close === "function" && dlg.open) dlg.close(); else dlg.removeAttribute("open");
  }
  $$("dialog.modal").forEach((dlg) => {
    dlg.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
      if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
    });
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) return closeDialog(dlg); // clic sul backdrop
      if (e.target.closest("[data-close]")) return closeDialog(dlg);
      if (e.target.closest('a[href^="#"]')) { lastTrigger = null; closeDialog(dlg); }
    });
  });

  /* ---------- Calendario (modal) ---------- */
  const calDlg = $("#calendar-dialog");
  $$("[data-open-calendar]").forEach((b) => b.addEventListener("click", () => openDialog(calDlg, b)));

  /* ---------- Pilates Retreats (modal) ---------- */
  const retreatDlg = $("#retreats-dialog");
  const retreats = (CFG.retreats && CFG.retreats.length) ? CFG.retreats : [];
  (function renderRetreats() {
    const root = $("[data-retreats-body]", retreatDlg);
    if (!root) return;
    if (!retreats.length) {
      root.innerHTML = `
        <div class="waiting">
          <svg class="waiting-icon" viewBox="0 0 48 48" aria-hidden="true"><path d="M4 38h40"/><path d="M10 38a14 14 0 0 1 28 0"/><path d="M24 10v6M11 16l4 4M37 16l-4 4"/></svg>
          <h3>Le prossime date saranno annunciate presto.</h3>
          <p>Periodicamente organizziamo ritiri ed esperienze dedicati al Pilates e al benessere. Lasciaci un messaggio per ricevere per prima tutte le informazioni.</p>
          <a href="#contatti" class="btn btn-primary">Ricevi informazioni</a>
        </div>`;
      return;
    }
    root.innerHTML = `<div class="retreat-list">${retreats.map((r) => `
      <article class="card retreat-item">
        ${r.dates ? `<p class="r-date">${esc(r.dates)}</p>` : ""}
        <h3>${esc(r.title)}</h3>
        ${r.location ? `<p class="r-place">${esc(r.location)}</p>` : ""}
        ${r.description ? `<p>${esc(r.description)}</p>` : ""}
        ${r.spots != null ? `<p class="lesson-spots ${r.spots ? "is-open" : ""}"><span class="dot" aria-hidden="true"></span>${r.spots ? r.spots + (r.spots === 1 ? " posto disponibile" : " posti disponibili") : "Completo"}</p>` : ""}
        ${r.bookingUrl && r.spots !== 0 ? `<a class="btn btn-primary btn-small" href="${esc(r.bookingUrl)}" target="_blank" rel="noopener">Prenota il tuo posto<span class="sr-only"> (si apre in una nuova scheda)</span></a>` : `<span class="lesson-pending">Iscrizioni in arrivo</span>`}
      </article>`).join("")}</div>`;
  })();
  $$("[data-open-retreats]").forEach((b) => b.addEventListener("click", () => openDialog(retreatDlg, b)));

  /* ---------- Effetti: Filosofia (archi) e Come funziona (timeline) ---------- */
  if ("IntersectionObserver" in window && !reduceMotion) {
    const fx = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        if (el.matches("[data-philosophy]")) el.classList.add("is-drawn");
        if (el.matches("[data-timeline]")) { el.classList.add("is-active"); requestAnimationFrame(() => el.style.setProperty("--progress", "1")); }
        fx.unobserve(el);
      });
    }, { threshold: 0.3 });
    $$("[data-philosophy], [data-timeline]").forEach((el) => fx.observe(el));
  } else {
    $$("[data-philosophy]").forEach((el) => el.classList.add("is-drawn"));
    $$("[data-timeline]").forEach((el) => { el.classList.add("is-active"); el.style.setProperty("--progress", "1"); });
  }

  /* ---------- Prezzi e abbonamenti per disciplina (modal) ---------- */
  const priceDlg = $("#pricing-dialog");
  function renderPricing(courseId) {
    const root = $("[data-pricing-body]", priceDlg);
    const name = courseName(courseId);
    $("#pricing-title", priceDlg).textContent = name;
    const list = pricing.filter((p) => !p.disciplines || !p.disciplines.length || p.disciplines.includes(courseId));
    if (!list.length) {
      root.innerHTML = `
        <div class="waiting">
          <svg class="waiting-icon" viewBox="0 0 48 48" aria-hidden="true"><path d="M8 40V24a16 16 0 0 1 32 0v16"/><path d="M16 40V25a8 8 0 0 1 16 0v15"/><path d="M4 40h40"/></svg>
          <h3>Le formule di ${esc(name)} stanno prendendo forma.</h3>
          <p>Presto potrai scoprire tutte le informazioni relative a lezioni singole, pacchetti e abbonamenti.</p>
          <a href="#contatti" class="btn btn-primary">Richiedi informazioni</a>
        </div>`;
      return;
    }
    root.innerHTML = `
      ${usingDemoPricing ? `<p class="demo-banner">Dati dimostrativi · visibili solo in sviluppo</p>` : ""}
      <div class="price-grid">
        ${list.map((p) => `
          <article class="card price-card">
            ${p.type ? `<p class="price-type">${esc(p.type)}</p>` : ""}
            <h3>${esc(p.name)}</h3>
            ${p.price ? `<p class="price-value">${esc(p.price)}</p>` : ""}
            <dl class="price-details">
              ${p.lessons ? `<div><dt>Lezioni</dt><dd>${esc(p.lessons)}</dd></div>` : ""}
              ${p.disciplines && p.disciplines.length ? `<div><dt>Discipline</dt><dd>${p.disciplines.map((d) => esc(courseName(d))).join(", ")}</dd></div>` : ""}
              ${p.validity ? `<div><dt>Validità</dt><dd>${esc(p.validity)}</dd></div>` : ""}
            </dl>
            ${p.conditions ? `<p class="price-conditions">${esc(p.conditions)}</p>` : ""}
            ${p.cta && p.cta.url ? `<a class="btn btn-primary" href="${esc(p.cta.url)}">${esc(p.cta.label || "Scopri di più")}</a>` : ""}
          </article>`).join("")}
      </div>`;
  }
  $$("[data-open-pricing]").forEach((b) => b.addEventListener("click", () => { renderPricing(b.dataset.openPricing); openDialog(priceDlg, b); }));

  /* ---------- Contacts, map, social, legal ---------- */
  (function contactData() {
    const c = CFG.contact || {};
    const addr = $("[data-address]");
    if (addr && c.address) addr.textContent = `${c.address}, ${c.city || "Cusano Milanino (MI)"}`;

    const map = $("[data-map]");
    if (map && c.address && c.mapEmbedUrl) {
      map.innerHTML = `<iframe src="${esc(c.mapEmbedUrl)}" title="Mappa: Solea Pilates Studio, ${esc(c.address)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
      map.hidden = false;
    }

    const social = $("[data-footer-social]");
    (CFG.studioSocial || []).filter((s) => s.url).forEach((s) => {
      const li = document.createElement("li");
      li.innerHTML = `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} Solea<span class="sr-only"> (si apre in una nuova scheda)</span></a>`;
      social.prepend(li);
    });

    const L = CFG.legal || {};
    const legal = $("[data-footer-legal]");
    const docs = [["Privacy Policy", L.privacyUrl], ["Cookie Policy", L.cookieUrl], ["Condizioni di prenotazione", L.bookingTermsUrl]];
    const items = docs.filter(([, u]) => u).map(([t, u]) => `<li><a href="${esc(u)}">${t}</a></li>`);
    if (!L.privacyUrl || !L.cookieUrl) items.push(`<li>Privacy e Cookie Policy in aggiornamento</li>`);
    if (L.companyInfo) items.push(`<li>${esc(L.companyInfo)}</li>`);
    legal.innerHTML = items.join("");

    const pl = $("[data-privacy-label]");
    if (pl && L.privacyUrl) pl.innerHTML = `Dichiaro di aver preso visione dell'<a href="${esc(L.privacyUrl)}" target="_blank" rel="noopener">informativa privacy</a>.`;
  })();

  /* ---------- Contact form ---------- */
  (function contactForm() {
    const form = $("[data-contact-form]");
    if (!form) return;
    const endpoint = (CFG.contact || {}).formEndpoint;
    const notice = $("[data-form-notice]", form);
    const status = $("[data-form-status]", form);
    const submit = $("button[type=submit]", form);

    if (!endpoint) {
      notice.hidden = false;
      notice.textContent = "Il servizio di invio delle richieste sarà disponibile prossimamente. Nel frattempo puoi seguire gli aggiornamenti sull'apertura tramite il profilo Instagram di Francesca.";
    }

    const rules = {
      name: (v) => v.trim().length < 2 ? "Inserisci il tuo nome e cognome." : "",
      email: (v) => !v.trim() ? "Inserisci il tuo indirizzo email." : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "Controlla l'indirizzo email: sembra non essere corretto." : "",
      phone: (v) => v.trim() && !/^[+()\d\s.-]{6,20}$/.test(v.trim()) ? "Il numero di telefono contiene caratteri non validi." : "",
      course: (v) => !v ? "Seleziona la disciplina di tuo interesse." : "",
      message: (v) => v.trim().length < 10 ? "Scrivi un messaggio di almeno 10 caratteri." : "",
      privacy: (_, el) => !el.checked ? "Per proseguire è necessario confermare la presa visione dell'informativa privacy." : ""
    };

    function check(el) {
      const rule = rules[el.name]; if (!rule) return true;
      const msg = rule(el.value, el);
      const err = $("#" + el.id + "-err");
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      if (err) err.textContent = msg;
      return !msg;
    }
    $$("input, select, textarea", form).forEach((el) => {
      el.addEventListener("blur", () => { if (el.getAttribute("aria-invalid") !== null || el.value) check(el); });
      el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") check(el); });
      el.addEventListener("change", () => { if (el.type === "checkbox" || el.tagName === "SELECT") check(el); });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      status.textContent = "";
      const fields = $$("input:not(.hp input), select, textarea", form).filter((el) => rules[el.name]);
      const invalid = fields.filter((el) => !check(el));
      if (invalid.length) { invalid[0].focus(); status.textContent = "Alcuni campi richiedono la tua attenzione."; return; }
      if (form.website.value) return; // honeypot

      if (!endpoint) {
        status.textContent = "La tua richiesta non è stata inviata: il servizio di contatto non è ancora attivo. Sarà disponibile prossimamente.";
        return;
      }

      submit.setAttribute("aria-disabled", "true"); submit.disabled = true;
      status.textContent = "Invio in corso…";
      try {
        const data = Object.fromEntries(new FormData(form).entries());
        data.privacy = true;
        const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        $$("[aria-invalid]", form).forEach((el) => el.removeAttribute("aria-invalid"));
        status.textContent = "Grazie! La tua richiesta è stata inviata correttamente. Ti risponderemo al più presto.";
      } catch (err) {
        status.textContent = "Non è stato possibile inviare la richiesta. Riprova tra qualche minuto.";
      } finally {
        submit.removeAttribute("aria-disabled"); submit.disabled = false;
      }
    });
  })();
})();
