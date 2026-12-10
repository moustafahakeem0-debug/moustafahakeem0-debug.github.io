document.documentElement.classList.add("js");
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cfg = window.CONFIG || {};
$("#y").textContent = new Date().getFullYear();

/* contact links */
const wa = $("#wa"), mail = $("#mail");
if (cfg.whatsapp) wa.href = "https://wa.me/" + cfg.whatsapp; else wa.href = "https://www.linkedin.com/in/moustafa-abdelhakim/";
$("#fab").href = wa.href;
if (cfg.email) mail.href = "mailto:" + cfg.email; else mail.remove();

/* language toggle */
let lang = localStorage.getItem("lang") || "ar";
function setLang(l) {
  lang = l; localStorage.setItem("lang", l);
  document.documentElement.lang = l; document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
  $$("[data-ar]").forEach(el => el.textContent = el.dataset[l]);
  $("#lang").textContent = l === "ar" ? "EN" : "ع";
  $$(".item").forEach(el => $(".tag b", el).textContent = el.dataset["n" + l]);
}
$("#lang").onclick = () => setLang(lang === "ar" ? "en" : "ar");

/* light / dark toggle (saved; applied before paint in <head>) */
const themeBtn = $("#theme"), root = document.documentElement;
const paintTheme = () => themeBtn.textContent = root.dataset.theme === "dark" ? "☀" : "☾";
themeBtn.onclick = () => {
  if (root.dataset.theme === "dark") { delete root.dataset.theme; localStorage.setItem("theme", "light"); }
  else { root.dataset.theme = "dark"; localStorage.setItem("theme", "dark"); }
  paintTheme();
};
paintTheme();

/* works grid */
const grid = $("#grid");
const io = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
}), { rootMargin: "200px" });
(window.VIDEOS || []).filter(w => !w.hidden).forEach(w => {
  w.type = "video";
  const el = document.createElement("figure");
  el.className = "item reveal"; el.dataset.nar = w.ar; el.dataset.nen = w.en;
  el.innerHTML = `<video muted loop playsinline preload="none" poster="${w.poster}" data-src="${w.src}" style="aspect-ratio:${w.w}/${w.h}"></video><span class="play">▶</span>`
    + `<figcaption class="tag"><b>${w.ar}</b><small>${w.cat}</small></figcaption>`;
  el.onclick = () => openLB(w);
  grid.appendChild(el);
  io.observe($("video", el));
});

/* client showcase: main piece in the middle, the rest on both sides; click a side piece to feature it */
const clients = $("#clients"), jump = $("#jump");
(window.CLIENTS || []).filter(c => !c.hidden)
  .map(c => ({ ...c, items: c.items.filter(it => !it.hidden) })).filter(c => c.items.length)
  .forEach(c => {
  const el = document.createElement("article");
  el.className = "client reveal"; el.id = "c-" + c.key;
  jump.insertAdjacentHTML("beforeend", `<a href="#c-${c.key}" data-ar="${c.ar}" data-en="${c.en}">${c.ar}</a>`);
  const thumb = (it, i) => `<button class="th" data-i="${i}" aria-label="${c.en} ${i + 1}"><img loading="lazy" decoding="async" src="${it.src}" alt=""></button>`;
  const rest = c.items.map(thumb).slice(1);
  el.innerHTML = `<div class="side a">${rest.filter((_, i) => i % 2 === 0).join("")}</div>
    <figure class="main tilt"><img loading="lazy" decoding="async" src="${c.items[0].src}" alt="${c.en} — ${c.cat}"></figure>
    <div class="side b">${rest.filter((_, i) => i % 2).join("")}</div>
    <h3 class="cname"><span data-ar="${c.ar}" data-en="${c.en}">${c.ar}</span><small>${c.cat} · ${c.items.length}</small></h3>`;
  const main = $(".main img", el);
  let cur = 0;
  $$(".th", el).forEach(b => b.onclick = () => {
    const i = +b.dataset.i; cur = i;
    $$(".th", el).forEach(x => x.classList.toggle("on", x === b));
    main.style.opacity = 0;
    setTimeout(() => { main.onload = () => main.style.opacity = 1; main.src = c.items[i].src; }, 180);
  });
  $(".main", el).onclick = () => openLB({ type: "image", src: c.items[cur].src, en: c.en, ar: c.ar, cat: c.cat });
  clients.appendChild(el);
});

/* lightbox */
const lb = $("#lb");
function openLB(w) {
  $(".lb-body", lb).innerHTML = w.type === "video"
    ? `<video src="${w.src}" controls autoplay playsinline></video>` : `<img src="${w.src}" alt="${w.en}">`;
  $(".lb-cap", lb).textContent = `${lang === "ar" ? w.ar : w.en} · ${w.cat}`;
  lb.classList.add("open"); lb.setAttribute("aria-hidden", "false");
}
function closeLB() { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); setTimeout(() => $(".lb-body", lb).innerHTML = "", 300); }
lb.onclick = e => { if (e.target === lb || e.target.classList.contains("x")) closeLB(); };
addEventListener("keydown", e => e.key === "Escape" && closeLB());

setLang(lang);

/* highlight the client chip of the showcase in view */
const chipIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  $$("a", jump).forEach(a => a.classList.toggle("on", a.hash === "#" + e.target.id));
  $(`a[href="#${e.target.id}"]`, jump)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
}), { rootMargin: "-45% 0px -45% 0px" });
$$(".client").forEach(c => chipIO.observe(c));

/* 3D tilt + glow on cards */
$$(".tilt").forEach(c => {
  c.addEventListener("pointermove", e => {
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%");
    c.style.transform = `perspective(800px) rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 12}deg)`;
  });
  c.addEventListener("pointerleave", () => c.style.transform = "");
});

/* GSAP reveals + counters (graceful if CDN fails) */
function anim() {
  if (!window.gsap) { $$(".reveal").forEach(e => { e.style.opacity = 1; e.style.transform = "none"; }); return; }
  gsap.registerPlugin(ScrollTrigger);
  gsap.to(".hero .reveal", { opacity: 1, y: 0, duration: 1.1, stagger: .12, ease: "expo.out", delay: .2 });
  ScrollTrigger.batch(".reveal:not(.hero .reveal)", {
    start: "top 90%", onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: .9, stagger: .08, ease: "power3.out" })
  });
  $$("[data-count]").forEach(el => ScrollTrigger.create({
    trigger: el, start: "top 90%", once: true,
    onEnter: () => gsap.to({ v: 0 }, { v: +el.dataset.count, duration: 1.6, ease: "power2.out", onUpdate() { el.textContent = Math.round(this.targets()[0].v); } })
  }));
  gsap.to(".portrait", { yPercent: -12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
}
if (window.gsap) anim(); else addEventListener("load", anim);
setTimeout(() => { if (!window.gsap) anim(); }, 3000);
