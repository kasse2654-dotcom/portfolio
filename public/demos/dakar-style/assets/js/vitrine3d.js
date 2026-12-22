// DAKAR STYLE · vitrine 3D de l'accueil
// Une chemise blanc cassé sur cintre se balance devant un soleil turquoise.
// Elle suit légèrement le doigt ou la souris. Image fixe si WebGL est absent
// ou si le visiteur a réduit les animations.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { chemisePoche, cintre } from "./models.js";

const conteneur = document.querySelector("[data-vitrine3d]");
const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function webglOk() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function lancer() {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  conteneur.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  // Soleil turquoise (disque + anneau), qui reçoit l'ombre de la chemise
  const soleil = new THREE.Mesh(new THREE.CircleGeometry(1.75, 96), new THREE.MeshStandardMaterial({ color: "#19c2b0", roughness: 0.9 }));
  soleil.position.set(0, 0.35, -1.2);
  soleil.receiveShadow = true;
  scene.add(soleil);
  const anneau = new THREE.Mesh(new THREE.RingGeometry(2.25, 2.29, 128), new THREE.MeshBasicMaterial({ color: "#19c2b0" }));
  anneau.position.copy(soleil.position).setZ(-1.21);
  scene.add(anneau);

  const cle = new THREE.DirectionalLight("#fff6ea", 2.4);
  cle.position.set(-2.5, 4, 6);
  cle.castShadow = true;
  cle.shadow.mapSize.set(1024, 1024);
  cle.shadow.radius = 6;
  Object.assign(cle.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  scene.add(cle);
  scene.add(new THREE.HemisphereLight("#ffffff", "#1a1c1c", 0.7));

  // Chemise + cintre, accrochés par le crochet (pivot en haut)
  const balancier = new THREE.Group();
  balancier.position.y = 2.05;
  scene.add(balancier);
  const ensemble = new THREE.Group();
  ensemble.position.y = -2.05;
  const chemise = chemisePoche("#efebe3");
  chemise.scale.setScalar(0.95);
  chemise.position.y = -0.18;
  ensemble.add(chemise, cintre());
  ensemble.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  balancier.add(ensemble);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.2, 9.6);
  camera.lookAt(0, 0.1, 0);
  const taille = () => {
    const w = conteneur.clientWidth, h = conteneur.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(taille).observe(conteneur);
  taille();

  let cible = 0, actuel = 0, visible = true;
  window.addEventListener("pointermove", (e) => { cible = (e.clientX / window.innerWidth - 0.5) * 2; }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(conteneur);

  const horloge = new THREE.Clock();
  (function image() {
    requestAnimationFrame(image);
    if (!visible) return;
    const t = horloge.getElapsedTime();
    actuel += (cible - actuel) * 0.04;
    balancier.rotation.z = Math.sin(t * 1.1) * 0.05 + actuel * 0.06;
    balancier.rotation.y = Math.sin(t * 0.5) * 0.22 + actuel * 0.35;
    renderer.render(scene, camera);
  })();
  conteneur.classList.add("is-3d");
}

if (conteneur && !calme && webglOk()) {
  try { lancer(); } catch (err) { console.warn("3D indisponible", err); }
}
