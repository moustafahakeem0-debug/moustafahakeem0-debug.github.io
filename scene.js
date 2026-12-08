// Lightweight 3D hero: liquid gold blob + orbiting particles. Skips on reduced-motion / no WebGL.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const canvas = document.getElementById("scene");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (canvas && !reduce) {
  const small = innerWidth < 760;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.75));
  const scene = new THREE.Scene();
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  // gold liquid blob
  const geo = new THREE.IcosahedronGeometry(1.6, small ? 32 : 64);
  const base = geo.attributes.position.array.slice();
  const mat = new THREE.MeshPhysicalMaterial({ color: 0x7a1422, metalness: 1, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, iridescence: 0.4 });
  const blob = new THREE.Mesh(geo, mat);
  scene.add(blob);

  // wire ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.012, 8, 200), new THREE.MeshBasicMaterial({ color: 0xf3e9dc, transparent: true, opacity: 0.45 }));
  ring.rotation.x = 1.2; scene.add(ring);
  const ring2 = ring.clone(); ring2.scale.setScalar(1.25); ring2.rotation.set(1.9, 0.4, 0); ring2.material = ring.material.clone(); ring2.material.opacity = 0.2; scene.add(ring2);

  // particles
  const N = small ? 500 : 1200, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const r = 3 + Math.random() * 6, t = Math.random() * 6.283, p = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(p) * Math.cos(t), r * Math.sin(p) * Math.sin(t), r * Math.cos(p)], i * 3); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xf3e9dc, size: 0.03, transparent: true, opacity: 0.8 }));
  scene.add(stars);

  // lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const l1 = new THREE.PointLight(0xfff0d0, 60); l1.position.set(4, 4, 5); scene.add(l1);
  const l2 = new THREE.PointLight(0xc0304a, 50); l2.position.set(-5, -2, 3); scene.add(l2);
  const l3 = new THREE.PointLight(0xf3e9dc, 25); l3.position.set(0, -4, -3); scene.add(l3);

  function place() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const rtl = document.documentElement.dir === "rtl";
    const x = w > 900 ? (rtl ? -2.6 : 2.6) : 0;
    [blob, ring, ring2].forEach(o => o.position.set(x, w > 900 ? 0 : 1.4, 0));
    blob.scale.setScalar(w > 900 ? 1 : 0.7);
  }
  addEventListener("resize", place); place();
  new MutationObserver(place).observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });

  let mx = 0, my = 0, visible = true;
  addEventListener("pointermove", e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(canvas);

  const v = new THREE.Vector3(), clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    const t = clock.getElapsedTime(), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      v.set(base[i * 3], base[i * 3 + 1], base[i * 3 + 2]).normalize();
      const n = Math.sin(v.x * 2.2 + t * 0.9) * Math.cos(v.y * 2.4 + t * 0.7) * Math.sin(v.z * 2 + t * 0.5);
      v.multiplyScalar(1.6 + n * 0.22); p.setXYZ(i, v.x, v.y, v.z);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
    blob.rotation.y = t * 0.15 + mx * 0.6; blob.rotation.x = my * 0.4;
    ring.rotation.z = t * 0.2; ring2.rotation.z = -t * 0.12;
    stars.rotation.y = t * 0.02 + mx * 0.1; stars.rotation.x = my * 0.05;
    camera.position.x += (mx * 0.8 - camera.position.x) * 0.04;
    camera.position.y += (-my * 0.5 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  })();
}
