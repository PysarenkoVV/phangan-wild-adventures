// Phangan Wild Adventures — site logic (vanilla). Content comes from content.js (shared with the PDF deck).
(() => {
  const UI = {
    ru: {
      nav: { routes: "Маршруты", map: "Карта", prepare: "Подготовка", prices: "Цены", book: "Бронирование" },
      hero: { kicker: "Koh Phangan · Thailand", cta: "Выбрать приключение" },
      routes: { kicker: "Маршруты", title: "Шесть глав <em>дикого острова</em>", more: "Маршрут подробно" },
      gallery: { kicker: "Остров вблизи", title: "Реальные места <em>наших троп</em>" },
      book: { title: "Остров <em>ждёт</em>", pdf: "Скачать каталог PDF" },
      foot: { credits: "Фото, карты и лицензии" },
      close: "Закрыть", map: "Схема маршрута", prof: "Профиль высоты", gal: "Фото маршрута"
    },
    en: {
      nav: { routes: "Routes", map: "Map", prepare: "Prepare", prices: "Prices", book: "Booking" },
      hero: { kicker: "Koh Phangan · Thailand", cta: "Choose your adventure" },
      routes: { kicker: "Routes", title: "Six chapters <em>of a wild island</em>", more: "Route details" },
      gallery: { kicker: "Up close", title: "The real places <em>on our trails</em>" },
      book: { title: "The island <em>is waiting</em>", pdf: "Download PDF catalogue" },
      foot: { credits: "Photos, maps & licences" },
      close: "Close", map: "Route map", prof: "Elevation profile", gal: "Route photos"
    }
  };
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const IMG = (k, thumb) => `assets/${thumb ? "thumb" : "img"}/${k.replace("/", "__")}.jpg`;
  const CAT = { easy: "Easy Adventure", jungle: "Jungle Explorer", wild: "Wild Expedition" };
  const dots = (v) => `<span class="dots" aria-label="${v}/5">${[1, 2, 3, 4, 5].map((i) => `<i class="${v >= i ? "f" : v >= i - .5 ? "h" : ""}"></i>`).join("")}</span>`;
  const diffTxt = (v) => (Number.isInteger(v) ? `${v}/5` : `${Math.floor(v)}–${Math.ceil(v)}/5`);
  const ARROW = `<i class="btn-ico"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg></i>`;
  let lang = new URLSearchParams(location.search).get("lang") || localStorage.getItem("pwa-lang") || (navigator.language || "ru").slice(0, 2);
  if (!["ru", "en"].includes(lang)) lang = "en";
  let L, U;
  const cap = (k) => { const c = (window.CREDITS || []).find((x) => x.key === k); return c ? (lang === "ru" ? c.cap_ru : c.cap_en) : ""; };
  const get = (o, p) => p.split(".").reduce((a, k) => a && a[k], o);

  function render() {
    L = window.CONTENT[lang]; U = UI[lang];
    document.documentElement.lang = lang;
    $$(".lang span").forEach((s) => s.classList.toggle("on", s.dataset.l === lang));
    const T = {
      nav: U.nav, hero: { ...U.hero, sub: L.coverSub },
      about: { kicker: L.conceptKicker, title: L.conceptTitle.replace("<br>", " "), lead: L.conceptLead, quote: L.conceptQuote },
      choose: { kicker: L.chooseKicker, title: L.chooseTitle }, routes: U.routes, map: { kicker: L.mapKicker, title: L.mapTitle.replace("<br>", " "), note: L.mapNote },
      gallery: U.gallery, prep: { kicker: L.prepKicker, title: L.prepTitle }, cmp: { kicker: L.cmpKicker, title: L.cmpTitle, note: L.cmpNote },
      book: { ...U.book, lead: L.finalLead, cta: L.finalCta }, foot: U.foot
    };
    $$("[data-i18n]").forEach((el) => (el.textContent = get(T, el.dataset.i18n) || ""));
    $$("[data-i18n-html]").forEach((el) => (el.innerHTML = get(T, el.dataset.i18nHtml) || ""));
    $("#heroMeta").innerHTML = L.coverMeta.map((m) => `<span>${m}</span>`).join("");
    $("#principles").innerHTML = L.principles.map(([n, h, p]) => `<div class="principle reveal"><b>${n}</b><h4>${h}</h4><p>${p}</p></div>`).join("");

    // bento categories (asymmetric)
    const size = { easy: "", jungle: "", wild: "" };
    $("#bento").innerHTML = ["easy", "jungle", "wild"].map((k) => { const c = L.cats[k]; return `
      <figure class="bcard shell ${size[k]} ${k} reveal"><div class="core">
        <img src="${IMG(c.photo)}" alt="" loading="lazy"><div class="sh"></div>
        <span class="chip ${k} tag">${c.routes}</span>
        <div class="txt"><h3>${c.name}</h3><p>${c.text}</p>
          <div class="meta"><div class="price">${c.from}<small>${L.perPerson} · ${c.fit}</small></div>${dots(c.diff)}</div></div>
      </div></figure>`; }).join("");

    // chapters
    const R = L.routes;
    $("#chapters").innerHTML = Object.keys(R).map((n) => {
      const r = R[n], f = r.facts, soon = n === "06", dev = n === "04";
      const chips = `<span class="chip ${r.cat}">${CAT[r.cat]}</span>${dev ? `<span class="chip warn">${L.status.dev}</span>` : ""}${soon ? `<span class="chip soon">Coming soon</span>` : ""}`;
      const facts = f ? `<div class="facts"><div><span>${L.labels.duration}</span>${f.duration.split(" · ")[0]}</div><div><span>${L.labels.distance}</span>${f.distance}</div><div class="${r.cat}"><span>${L.labels.difficulty}</span>${dots(f.difficulty)}</div><div><span>${L.labels.price}</span>${f.price}</div></div>` : `<p class="note" style="margin:24px 0 32px">${r.note}</p>`;
      const side = (r.inset || []).map((p) => `<figure class="shell reveal"><div class="core"><img src="${IMG(p, true)}" alt="${cap(p)}" loading="lazy"></div></figure>`).join("");
      return `<article class="chapter" id="route-${n}">
        <div class="chapter-media"><img src="${IMG(r.hero)}" alt="${r.heroCap}" loading="lazy"></div><div class="chapter-shade"></div>
        <div class="chapter-inner"><div>
          <div class="chapter-num reveal" aria-hidden="true">${n}</div>
          <div class="chips reveal">${chips}</div>
          <h3 class="reveal">${r.name}</h3><div class="tl reveal">${r.tagline}</div>
          <p class="intro reveal">${r.intro}</p>
          <div class="reveal">${facts}</div>
          ${soon ? "" : `<button class="btn ghost reveal" data-open="${n}"><span>${U.routes.more}</span>${ARROW}</button>`}
        </div><div class="chapter-side">${side}</div></div>
      </article>`;
    }).join("");

    // map list + hotspots
    const numCls = (n) => (n === "04" ? "dev" : n === "06" ? "soon" : R[n].cat);
    const stat = (n) => (n === "04" ? `<span class="st">${L.status.dev}</span>` : n === "06" ? `<span class="st" style="color:#cfd6d2">${L.status.soon}</span>` : "");
    $("#rlist").innerHTML = Object.keys(R).map((n) => `<li data-r="${n}"><button data-goto="${n}"><span class="rnum ${numCls(n)}">${n}</span><span><span class="nm">${R[n].name}</span><span class="ct" style="display:block">${CAT[R[n].cat]}</span></span>${stat(n)}</button></li>`).join("");
    $("#islandImg").src = `assets/maps/island${lang === "en" ? ".en" : ""}.jpg`;
    $$(".hot").forEach((h) => h.remove());
    Object.entries(window.PINS || {}).forEach(([n, [x, y]]) => {
      const b = document.createElement("button"); b.className = "hot"; b.style.left = x + "%"; b.style.top = y + "%"; b.dataset.goto = n; b.dataset.r = n; b.setAttribute("aria-label", R[n].name);
      $("#mapframe").appendChild(b);
    });

    // gallery strip
    const stripKeys = ["than-sadet/ts-cascade", "bottle-beach/bottle-wide", "phaeng-domsila/domsila-view", "bamboo-wai-nam/haad-tien-bay", "than-sadet/ts-tree", "paradise-waterfall/chaloklum-aerial-cove", "bottle-beach/bottle-longtail", "than-sadet/ts-beach-headland", "phaeng-domsila/phaeng-stream", "general/viewpoint-coast", "jungle-viewpoint/khaora-trail", "paradise-waterfall/chaloklum-boats"];
    $("#strip").innerHTML = stripKeys.map((k, i) => `<figure class="${i % 3 === 0 ? "w" : "n"} reveal"><div class="shell"><div class="core"><img src="${IMG(k, true)}" alt="${cap(k)}" loading="lazy"></div></div><figcaption>${cap(k)}</figcaption></figure>`).join("");

    // prepare
    $("#prepGrid").innerHTML = [[L.bringTitle, L.bring], [L.reqTitle, L.req], [L.safeTitle, L.safe]].map(([h, items]) => `<div class="prep-card shell reveal"><div class="core"><h4>${h}</h4><ul>${items.map((x) => `<li>${x}</li>`).join("")}</ul></div></div>`).join("");

    // prices
    const C = L.cmpCols;
    $("#ptable").innerHTML = `<div class="prow h" role="row">${C.map((c) => `<span>${c}</span>`).join("")}</div>` + Object.keys(R).map((n) => { const r = R[n], f = r.facts; return `<div class="prow ${r.cat}" role="row">
      <span class="nm"><span class="rnum ${numCls(n)}">${n}</span><span>${r.name}${stat(n)}</span></span>
      <span><span class="lbl">${C[1]}</span>${CAT[r.cat]}</span><span><span class="lbl">${C[2]}</span>${f ? f.duration.split(" · ")[0] : "—"}</span>
      <span><span class="lbl">${C[3]}</span>${f ? dots(f.difficulty) : "—"}</span><span><span class="lbl">${C[4]}</span>${f ? f.age : "—"}</span>
      <span class="pr"><span class="lbl">${C[5]}</span>${f ? f.price.replace(/ \(.*\)/, "") : "—"}</span></div>`; }).join("");

    $("#pdfLink").href = `assets/downloads/Phangan_Wild_Adventures_${lang.toUpperCase()}.pdf`;
    $("#credits").innerHTML = `<p>${L.creditsLead}</p>` + (window.CREDITS || []).map((c) => `<p>${lang === "ru" ? c.cap_ru : c.cap_en} — ${c.author}, ${c.license}. <a href="${c.url}" target="_blank" rel="noopener">Wikimedia Commons</a></p>`).join("");
    observe();
  }

  // drawer
  function openRoute(n) {
    const r = L.routes[n], f = r.facts; if (!f) return;
    const dev = n === "04";
    const prof = ["02", "03", "04", "05"].includes(n) ? `<div class="dr-prof"><div class="h5">${U.prof}</div><img src="assets/maps/profile-${n}.svg" alt=""></div>` : "";
    $("#drawerPanel").innerHTML = `
      <button class="dr-close" data-close aria-label="${U.close}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <div class="dr-hero"><img src="${IMG(r.hero)}" alt="${r.heroCap}"></div>
      <div class="dr-body">
        <div style="display:flex;gap:10px;flex-wrap:wrap"><span class="chip ${r.cat}">Route ${n}</span><span class="chip ${r.cat}">${CAT[r.cat]}</span>${dev ? `<span class="chip warn">${L.status.dev}</span>` : ""}</div>
        <h3>${r.name}</h3><div class="tl">${r.tagline}</div><p class="lead">${r.intro}</p>
        <div class="dr-stats">
          ${[["duration", f.duration], ["distance", f.distance], ["gain", f.gain], ["walk", f.walk], ["difficulty", diffTxt(f.difficulty)], ["age", f.age], ["fitness", f.fitness], ["price", f.price]].map(([k, v]) => `<div><span>${L.labels[k]}</span><b>${v}</b></div>`).join("")}
        </div>
        ${r.variants ? `<div class="variants">${r.variants.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join("")}</div>` : ""}
        <div class="dr-cols"><div><div class="h5">${L.labels.programme}</div><ol class="steps">${r.programme.map((s) => `<li>${s}</li>`).join("")}</ol></div>
          <div><div class="h5">${L.labels.safety}</div><p class="safety ${dev ? "warn" : ""}">${r.safety}</p><p class="prelim">${L.prelim}</p></div></div>
        <div class="dr-map"><div class="h5">${U.map}</div><div class="shell"><div class="core"><img src="assets/maps/route-${n}${lang === "en" ? ".en" : ""}.jpg" alt="${U.map}" loading="lazy"></div></div><p class="cap">${r.mapCap}</p>${prof}</div>
        <div class="dr-gal">${[...(r.inset || []), ...(r.gallery || [])].map((p) => `<figure class="shell"><div class="core"><img src="${IMG(p, true)}" alt="${cap(p)}" loading="lazy"></div><figcaption>${cap(p)}</figcaption></figure>`).join("")}</div>
      </div>`;
    $("#drawer").classList.add("open"); $("#drawer").setAttribute("aria-hidden", "false"); document.body.classList.add("locked");
    $("#drawerPanel").scrollTop = 0; history.replaceState(null, "", `#route-${n}`);
  }
  function closeDrawer() { $("#drawer").classList.remove("open"); $("#drawer").setAttribute("aria-hidden", "true"); document.body.classList.remove("locked"); }

  // reveal on view
  let io;
  function observe() {
    io && io.disconnect();
    io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    $$(".reveal:not(.in)").forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });
  }

  // events
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open],[data-close],[data-goto],#lang,#burger,.menu a");
    if (!t) return;
    if (t.dataset.open) openRoute(t.dataset.open);
    else if (t.hasAttribute("data-close")) closeDrawer();
    else if (t.dataset.goto) { const n = t.dataset.goto; if (L.routes[n].facts) openRoute(n); else document.getElementById("route-" + n).scrollIntoView(); }
    else if (t.id === "lang") { lang = lang === "ru" ? "en" : "ru"; localStorage.setItem("pwa-lang", lang); render(); }
    else if (t.id === "burger" || t.matches(".menu a")) { const open = !$("#menu").classList.contains("open"); $("#menu").classList.toggle("open", open); $("#burger").setAttribute("aria-expanded", open); $("#menu").setAttribute("aria-hidden", !open); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
  // hover sync between map list and hotspots
  document.addEventListener("mouseover", (e) => { const t = e.target.closest("[data-r]"); $$("[data-r]").forEach((x) => x.classList.toggle("on", !!t && x.dataset.r === t.dataset.r)); });
  // nav becomes solid after hero
  new IntersectionObserver(([e]) => $("#nav").classList.toggle("solid", !e.isIntersecting), { threshold: 0.15 }).observe($("#hero"));
  // drag-to-scroll gallery strip (desktop)
  const st = $("#strip"); let down = false, sx = 0, sl = 0;
  st.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; sx = e.clientX; sl = st.scrollLeft; st.style.scrollSnapType = "none"; });
  addEventListener("pointerup", () => { down = false; st.style.scrollSnapType = ""; });
  st.addEventListener("pointermove", (e) => { if (down) st.scrollLeft = sl - (e.clientX - sx); });

  render();
  const m = location.hash.match(/^#route-(\d\d)$/); if (m && L.routes[m[1]].facts) openRoute(m[1]);
})();
