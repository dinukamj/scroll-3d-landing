import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const { gsap } = window;
gsap.registerPlugin(window.ScrollTrigger);

/* ------------------------------------------------------------------ *
 *  Renderer + scene
 * ------------------------------------------------------------------ */
const canvas = document.getElementById("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 6);

/* Environment for metallic reflections */
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

/* ------------------------------------------------------------------ *
 *  The "crystal" — faceted core + wireframe shell + glow
 * ------------------------------------------------------------------ */
const group = new THREE.Group();
scene.add(group);

const COLOR_GOLD = new THREE.Color("#e0a83d");
const COLOR_STEEL = new THREE.Color("#7fb0c0");
const COLOR_WARM = new THREE.Color("#f0c878");

const coreGeo = new THREE.IcosahedronGeometry(1.4, 1);
const coreMat = new THREE.MeshStandardMaterial({
  color: COLOR_GOLD.clone(),
  metalness: 1.0,
  roughness: 0.18,
  flatShading: true,
});
const core = new THREE.Mesh(coreGeo, coreMat);
group.add(core);

/* Wireframe shell slightly larger */
const shellGeo = new THREE.IcosahedronGeometry(1.62, 1);
const shellMat = new THREE.MeshBasicMaterial({
  color: COLOR_WARM.clone(),
  wireframe: true,
  transparent: true,
  opacity: 0.18,
});
const shell = new THREE.Mesh(shellGeo, shellMat);
group.add(shell);

/* Inner glow point */
const glow = new THREE.PointLight(COLOR_WARM.clone(), 6, 12, 2);
group.add(glow);

/* Accent rim lights */
const rimA = new THREE.DirectionalLight(COLOR_GOLD.clone(), 2.2);
rimA.position.set(5, 4, 5);
scene.add(rimA);
const rimB = new THREE.DirectionalLight(COLOR_STEEL.clone(), 1.4);
rimB.position.set(-6, -3, 2);
scene.add(rimB);
scene.add(new THREE.AmbientLight(0xffffff, 0.15));

/* ------------------------------------------------------------------ *
 *  Particle field
 * ------------------------------------------------------------------ */
const COUNT = 900;
const positions = new Float32Array(COUNT * 3);
for (let i = 0; i < COUNT; i++) {
  const r = 6 + Math.random() * 14;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
  positions[i * 3 + 2] = r * Math.cos(phi);
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
const pMat = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.018,
  transparent: true,
  opacity: 0.45,
  sizeAttenuation: true,
});
const particles = new THREE.Points(pGeo, pMat);
scene.add(particles);

/* ------------------------------------------------------------------ *
 *  Pointer parallax
 * ------------------------------------------------------------------ */
const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
window.addEventListener("pointermove", (e) => {
  pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
  pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
});

/* ------------------------------------------------------------------ *
 *  Scroll choreography (GSAP ScrollTrigger)
 *  Each scrub timeline drives camera + object through the narrative.
 * ------------------------------------------------------------------ */
const master = gsap.timeline({
  scrollTrigger: {
    trigger: "main",
    start: "top top",
    end: "bottom bottom",
    scrub: 1,
  },
});

// Hero -> Build : content sits right, so crystal drifts LEFT & shrinks
master
  .to(group.position, { x: -2.1, y: 0.2, ease: "power1.inOut" }, 0)
  .to(group.scale, { x: 0.72, y: 0.72, z: 0.72, ease: "power1.inOut" }, 0)
  .to(coreMat.color, { r: COLOR_STEEL.r, g: COLOR_STEEL.g, b: COLOR_STEEL.b }, 0)
  .to(camera.position, { z: 5.2, ease: "power1.inOut" }, 0)

  // Build -> Projects : content sits left, so crystal swings RIGHT, grows, warm
  .to(group.position, { x: 2.2, y: -0.1, ease: "power1.inOut" }, 1)
  .to(group.scale, { x: 0.9, y: 0.9, z: 0.9, ease: "power1.inOut" }, 1)
  .to(coreMat.color, { r: COLOR_WARM.r, g: COLOR_WARM.g, b: COLOR_WARM.b }, 1)
  .to(camera.position, { z: 6, ease: "power1.inOut" }, 1)

  // Projects -> Contact : crystal recenters, blooms, gold again
  .to(group.position, { x: 0, y: 0, ease: "power1.inOut" }, 2)
  .to(group.scale, { x: 1.25, y: 1.25, z: 1.25, ease: "power1.inOut" }, 2)
  .to(coreMat.color, { r: COLOR_GOLD.r, g: COLOR_GOLD.g, b: COLOR_GOLD.b }, 2)
  .to(shellMat, { opacity: 0.35 }, 2)
  .to(camera.position, { z: 4.6, ease: "power1.inOut" }, 2);

/* Progress bar */
gsap.to("#progress", {
  width: "100%",
  ease: "none",
  scrollTrigger: { trigger: "main", start: "top top", end: "bottom bottom", scrub: 0.3 },
});

/* Reveal content per panel */
gsap.utils.toArray(".panel").forEach((panel) => {
  const items = panel.querySelectorAll(".reveal");
  gsap.to(items, {
    opacity: 1,
    y: 0,
    duration: 0.9,
    stagger: 0.08,
    ease: "power3.out",
    scrollTrigger: { trigger: panel, start: "top 70%" },
  });
});

/* ------------------------------------------------------------------ *
 *  Render loop
 * ------------------------------------------------------------------ */
const clock = new THREE.Clock();
function tick() {
  const t = clock.getElapsedTime();

  // idle rotation
  group.rotation.y += 0.0025;
  group.rotation.x = Math.sin(t * 0.3) * 0.12;
  shell.rotation.y -= 0.0014;
  shell.rotation.z += 0.0008;

  // particle drift
  particles.rotation.y = t * 0.01;

  // pulse glow
  glow.intensity = 5 + Math.sin(t * 1.6) * 1.8;

  // pointer parallax (eased) — scroll owns camera.z, so we only nudge x/y
  pointer.x += (pointer.tx - pointer.x) * 0.04;
  pointer.y += (pointer.ty - pointer.y) * 0.04;
  group.rotation.y += pointer.x * 0.0015;
  camera.position.x = pointer.x * 0.35;
  camera.position.y = -pointer.y * 0.25;
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
tick();

/* ------------------------------------------------------------------ *
 *  Resize
 * ------------------------------------------------------------------ */
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  ScrollTrigger.refresh();
});

/* ------------------------------------------------------------------ *
 *  Loader hand-off
 * ------------------------------------------------------------------ */
const loader = document.getElementById("loader");
const loaderBar = document.querySelector(".loader-bar span");
let p = 0;
const fill = setInterval(() => {
  p = Math.min(100, p + Math.random() * 22);
  loaderBar.style.width = p + "%";
  if (p >= 100) {
    clearInterval(fill);
    setTimeout(() => {
      loader.classList.add("done");
      ScrollTrigger.refresh();
    }, 300);
  }
}, 120);
