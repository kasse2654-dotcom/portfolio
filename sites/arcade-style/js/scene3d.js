// ARCADE STYLE · basket 3D réaliste de l'accueil (three.js)
// Modèle : « Materials Variants Shoe » de Shopify, licence CC BY 4.0 (crédit dans le pied de page).
// - Accueil : la basket tourne doucement ; on la fait pivoter au doigt ou à la souris,
//   et les pastilles changent son coloris (3 coloris inclus dans le modèle).
// - Section « Anatomie » : en faisant défiler, la caméra fait le tour et s'approche de chaque partie.
// Si WebGL est indisponible ou si l'utilisateur réduit les animations, l'image fixe reste affichée.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const MODELE = "assets/models/sneaker.glb";
const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function webglOk() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

// Un seul téléchargement du modèle, partagé par les deux scènes
let gltfPromesse = null;
const chargerModele = () => (gltfPromesse ??= new GLTFLoader().loadAsync(MODELE));

// Applique un coloris (KHR_materials_variants) à une copie du modèle
async function appliquerColoris(gltf, racine, nom) {
  const variantes = gltf.userData.gltfExtensions?.KHR_materials_variants?.variants ?? [];
  const index = variantes.findIndex((v) => v.name === nom);
  if (index < 0) return;
  const taches = [];
  racine.traverse((o) => {
    const liens = o.isMesh && o.userData.gltfExtensions?.KHR_materials_variants?.mappings;
    const lien = liens && liens.find((m) => m.variants.includes(index));
    if (lien) taches.push(gltf.parser.getDependency("material", lien.material).then((m) => { o.material = m; }));
  });
  await Promise.all(taches);
}

async function scene3d(conteneur, { mode }) {
  const gltf = await chargerModele();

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
  scene.environmentIntensity = 0.75;

  const cle = new THREE.DirectionalLight("#fff4e6", 2);
  cle.position.set(-3, 5, 5);
  scene.add(cle);
  const contre = new THREE.DirectionalLight("#c6ff3d", 2.2); // liseré lime derrière la chaussure
  contre.position.set(3, 2, -5);
  scene.add(contre);

  // Modèle centré et mis à l'échelle (3,4 unités de long)
  const chaussure = gltf.scene.clone(true);
  const boite = new THREE.Box3().setFromObject(chaussure);
  const dim = boite.getSize(new THREE.Vector3());
  const echelle = 3.4 / Math.max(dim.x, dim.z);
  chaussure.scale.setScalar(echelle);
  const centre = boite.getCenter(new THREE.Vector3()).multiplyScalar(echelle);
  chaussure.position.set(-centre.x, -centre.y - 0.2, -centre.z);
  const pivot = new THREE.Group();
  pivot.add(chaussure);
  scene.add(pivot);
  await appliquerColoris(gltf, chaussure, "street");

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, 1.4, 6.4);
  camera.lookAt(0, 0, 0);
  let recul = 1;
  function taille() {
    const w = conteneur.clientWidth, h = conteneur.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    recul = w / h < 1 ? 1.25 : w < 600 ? 1.18 : 1;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(taille).observe(conteneur);
  taille();

  // Accueil : rotation au doigt / à la souris + pastilles de coloris
  let glisse = null, ajout = 0, vitesse = 0;
  if (mode === "hero") {
    conteneur.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      glisse = e.clientX;
      conteneur.setPointerCapture(e.pointerId);
    });
    conteneur.addEventListener("pointermove", (e) => {
      if (glisse === null) return;
      vitesse = (e.clientX - glisse) * 0.008;
      ajout += vitesse;
      glisse = e.clientX;
    });
    const fin = () => { glisse = null; };
    conteneur.addEventListener("pointerup", fin);
    conteneur.addEventListener("pointercancel", fin);

    const pastilles = conteneur.querySelectorAll("[data-coloris]");
    pastilles.forEach((b) => b.addEventListener("click", async () => {
      await appliquerColoris(gltf, chaussure, b.dataset.coloris);
      pastilles.forEach((p) => p.setAttribute("aria-pressed", String(p === b)));
    }));
    conteneur.querySelector(".coloris")?.removeAttribute("hidden");
  }

  // Anatomie : l'avancement du défilement choisit l'angle et le cadrage
  const section = mode === "anatomie" ? conteneur.closest("[data-anatomie]") : null;
  const etapes = section ? [...section.querySelectorAll("[data-etape]")] : [];
  // Une vue par étape : [rotation, distance caméra, hauteur caméra, point visé (y)]
  const vues = [
    [-0.6, 7.6, 1.4, 0.0],   // 01 la tige en maille
    [-0.9, 5.8, 3.4, 0.3],  // 02 les lacets, vus de haut
    [0.0, 6.2, 0.9, 0.0],   // 03 les bandes sur le côté
    [0.45, 6.0, 0.15, -0.35], // 04 la semelle en mousse
  ];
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
      camera.position.set(0, 1.4, 6.4 * recul);
      camera.lookAt(0, 0, 0);
    } else {
      lisse += (avancement() - lisse) * 0.1;
      const p = lisse * (vues.length - 1);
      const i = Math.min(vues.length - 2, Math.floor(p));
      const k = THREE.MathUtils.smootherstep(p - i, 0, 1);
      const [r, d, h, y] = vues[i].map((v, n) => THREE.MathUtils.lerp(v, vues[i + 1][n], k));
      pivot.rotation.y = r;
      camera.position.set(0, h, d * recul);
      camera.lookAt(0, y, 0);
      const actif = Math.min(etapes.length - 1, Math.round(p));
      etapes.forEach((el, n) => el.classList.toggle("is-active", n === actif));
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
      scene3d(el, { mode: el.dataset.scene3d }).catch((err) => console.warn("3D indisponible", err));
    }, { rootMargin: "300px" });
    io.observe(el);
  });
}
