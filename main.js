document.documentElement.classList.add("js");
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cfg = window.CONFIG || {};
$("#y").textContent = new Date().getFullYear();

/* contact links */
const wa = $("#wa"), mail = $("#mail");
if (cfg.whatsapp) wa.href = "https://wa.me/" + cfg.whatsapp; else wa.href = "https://www.linkedin.com/in/moustafa-abdelhakim/";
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

/* works grid */
const grid = $("#grid");
const io = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
}), { rootMargin: "200px" });
(window.WORKS || []).forEach(w => {
  const el = document.createElement("figure");
  el.className = "item reveal"; el.dataset.type = w.type; el.dataset.nar = w.ar; el.dataset.nen = w.en;
  const ratio = `aspect-ratio:${w.w}/${w.h}`;
  el.innerHTML = w.type === "video"
    ? `<video muted loop playsinline preload="none" poster="${w.poster}" data-src="${w.src}" style="${ratio}"></video><span class="play">▶</span>`
    : `<img loading="lazy" decoding="async" src="${w.src}" alt="${w.en} — ${w.cat}" style="${ratio}">`;
  el.insertAdjacentHTML("beforeend", `<figcaption class="tag"><b>${w.ar}</b><small>${w.cat}</small></figcaption>`);
  el.onclick = () => openLB(w);
  grid.appendChild(el);
  if (w.type === "video") io.observe($("video", el));
});
$$(".filters button").forEach(b => b.onclick = () => {
  $$(".filters button").forEach(x => x.classList.toggle("on", x === b));
  $$(".item").forEach(it => it.classList.toggle("hide", b.dataset.f !== "all" && it.dataset.type !== b.dataset.f));
  window.ScrollTrigger && ScrollTrigger.refresh();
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

/* cursor */
const cur = $(".cursor");
addEventListener("pointermove", e => { cur.style.left = e.clientX + "px"; cur.style.top = e.clientY + "px"; });
document.addEventListener("pointerover", e => cur.classList.toggle("big", !!e.target.closest("a,button,.item")));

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
