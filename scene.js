// Hero 3D: a ring of real client designs orbiting the portrait. Drag to spin, tap a design to jump to that client.
// Skips on reduced-motion / no WebGL (page works without it).
import * as THREE from "three";

const canvas = document.getElementById("scene");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const picks = (window.CLIENTS || []).filter(c => !c.hidden)
  .map(c => ({ key: c.key, it: c.items.find(i => !i.hidden) })).filter(p => p.it).slice(0, 14);

if (canvas && !reduce && picks.length) {
  const small = innerWidth < 760;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0.6, 11);

  const ring = new THREE.Group(); scene.add(ring);
  const R = 3.7, loader = new THREE.TextureLoader(), cards = [];
  picks.forEach((p, i) => {
    const a = (i / picks.length) * Math.PI * 2, h = 1.55, w = h * Math.min(p.it.w / p.it.h || .8, 1.2);
    const tex = loader.load(p.it.src); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
    const card = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    // white border behind each design so it reads as a printed card
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(w + .12, h + .12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide }));
    frame.position.z = -0.01; card.add(frame);
    card.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
    card.rotation.y = a; card.userData = { key: p.key, mats: [mat, frame.material] };
    ring.add(card); cards.push(card);
  });
  ring.rotation.x = 0.42; ring.rotation.z = -0.08;

  function place() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const wide = w > 900, rtl = document.documentElement.dir === "rtl";
    ring.position.set(wide ? (rtl ? -3 : 3) : 0, wide ? 0 : 2.1, 0);
    ring.scale.setScalar(wide ? 0.82 : 0.55);
  }
  addEventListener("resize", place); place();
  new MutationObserver(place).observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });

  // drag to spin (with inertia), hover parallax, tap to jump
  let spin = 0, vel = 0.0025, drag = null, moved = 0, mx = 0, my = 0, visible = true;
  canvas.addEventListener("pointerdown", e => { drag = e.clientX; moved = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => {
    mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5;
    if (drag === null) return;
    const d = (e.clientX - drag) * 0.005; drag = e.clientX; moved += Math.abs(d); vel = d; spin += d;
  });
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  canvas.addEventListener("pointerup", e => {
    drag = null;
    if (moved > 0.03) return;
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(cards, false)[0];
    if (hit) document.getElementById("c-" + hit.object.userData.key)?.scrollIntoView({ behavior: "smooth" });
  });
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(canvas);

  const v = new THREE.Vector3(), clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    const t = clock.getElapsedTime();
    if (drag === null) { vel += (0.0025 - vel) * 0.03; spin += vel; }
    ring.rotation.y = spin;
    cards.forEach((c, i) => {
      c.position.y = Math.sin(t * 0.8 + i) * 0.12 + Math.sin((i / cards.length) * Math.PI * 4) * 0.35;
      c.getWorldPosition(v);
      const front = THREE.MathUtils.clamp((v.z + 2) / 6, 0, 1); // fade cards that swing behind the portrait
      c.userData.mats.forEach(m => m.opacity = 0.18 + front * 0.82);
    });
    camera.position.x += (mx * 0.9 - camera.position.x) * 0.04;
    camera.position.y += (0.6 - my * 0.6 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  })();
}
