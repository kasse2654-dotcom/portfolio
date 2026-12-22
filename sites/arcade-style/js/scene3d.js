// ARCADE STYLE · sneaker 3D de l'accueil (three.js)
// - Accueil : l'Arcade Runner tourne doucement ; on peut la faire pivoter au doigt ou à la souris.
// - Section « Anatomie » : en faisant défiler, la chaussure pivote puis se décompose couche par couche.
// Si WebGL est indisponible ou si l'utilisateur réduit les animations, l'image fixe reste affichée.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { sneaker, C } from "./models.js";

const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function webglOk() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function scene3d(conteneur, { mode }) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  conteneur.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;

  const cle = new THREE.DirectionalLight("#fff4e6", 2.2);
  cle.position.set(-3, 5, 5);
  scene.add(cle);
  const contre = new THREE.DirectionalLight(C.lime, 1.5); // liseré lime derrière la chaussure
  contre.position.set(3, 2, -5);
  scene.add(contre);
  scene.add(new THREE.HemisphereLight("#ffffff", "#202124", 0.6));

  const chaussure = sneaker({ tige: C.noir, accent: C.lime });
  const pivot = new THREE.Group();
  pivot.add(chaussure);
  chaussure.position.set(0, -0.7, 0);
  scene.add(pivot);

  // Positions de départ, pour la vue éclatée
  const pieces = [];
  chaussure.traverse((o) => {
    if (o.isMesh || o.name === "lacets") pieces.push({ o, depart: o.position.clone() });
  });
  const ecart = (o) => {
    if (o.name === "semelle") return new THREE.Vector3(0, -0.55, 0);
    if (o.name === "amorti") return new THREE.Vector3(0, -0.28, 0);
    if (o.name === "lacets") return new THREE.Vector3(0, 0.5, 0);
    if (o.name === "accent") return new THREE.Vector3(o.position.x < -1.2 ? -0.6 : 0, 0.1, Math.sign(o.position.z || 0) * 0.45);
    return null;
  };

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, 1.4, 8.2);
  camera.lookAt(0, 0, 0);

  function taille() {
    const w = conteneur.clientWidth, h = conteneur.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const base = mode === "hero" ? 6.4 : 8.2;
    camera.position.z = w / h < 1 ? base * 1.25 : base;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(taille).observe(conteneur);
  taille();

  // Rotation au doigt / à la souris (accueil)
  let glisse = null, ajout = 0, vitesse = 0;
  if (mode === "hero") {
    conteneur.addEventListener("pointerdown", (e) => { glisse = e.clientX; conteneur.setPointerCapture(e.pointerId); });
    conteneur.addEventListener("pointermove", (e) => {
      if (glisse === null) return;
      vitesse = (e.clientX - glisse) * 0.008;
      ajout += vitesse;
      glisse = e.clientX;
    });
    const fin = () => { glisse = null; };
    conteneur.addEventListener("pointerup", fin);
    conteneur.addEventListener("pointercancel", fin);
  }

  // Avancement du défilement dans la section (anatomie)
  const section = mode === "anatomie" ? conteneur.closest("[data-anatomie]") : null;
  const etapes = section ? [...section.querySelectorAll("[data-etape]")] : [];
  function avancement() {
    if (!section) return 0;
    const r = section.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    return THREE.MathUtils.clamp(-r.top / Math.max(total, 1), 0, 1);
  }

  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: "100px" }).observe(conteneur);

  const horloge = new THREE.Clock();
  let lisse = 0;
  function image() {
    requestAnimationFrame(image);
    if (!visible) return;
    const t = horloge.getElapsedTime();
    if (mode === "hero") {
      if (glisse === null) { vitesse *= 0.94; ajout += vitesse; }
      pivot.rotation.y = -0.6 + Math.sin(t * 0.35) * 0.35 + ajout;
      pivot.position.y = Math.sin(t * 1.1) * 0.06;
      pivot.rotation.z = Math.sin(t * 0.7) * 0.025;
    } else {
      lisse += (avancement() - lisse) * 0.12;
      const tour = THREE.MathUtils.smoothstep(lisse, 0, 0.45);
      const eclate = THREE.MathUtils.smoothstep(lisse, 0.4, 0.85);
      pivot.rotation.y = -0.6 + tour * Math.PI * 0.9;
      pivot.rotation.x = eclate * 0.18;
      for (const { o, depart } of pieces) {
        const d = ecart(o);
        if (d) o.position.copy(depart).addScaledVector(d, eclate);
      }
      const actif = Math.min(etapes.length - 1, Math.floor(lisse * etapes.length * 0.999));
      etapes.forEach((el, i) => el.classList.toggle("is-active", i === actif));
    }
    renderer.render(scene, camera);
  }
  image();
  conteneur.classList.add("is-3d");
}

if (!calme && webglOk()) {
  document.querySelectorAll("[data-scene3d]").forEach((el) => {
    // Chargé seulement à l'approche, pour ne pas ralentir l'arrivée sur la page
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      try { scene3d(el, { mode: el.dataset.scene3d }); } catch (err) { console.warn("3D indisponible", err); }
    }, { rootMargin: "300px" });
    io.observe(el);
  });
}
