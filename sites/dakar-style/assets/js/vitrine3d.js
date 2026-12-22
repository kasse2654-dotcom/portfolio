// DAKAR STYLE · vitrine 3D de l'accueil
// Les vraies photos des 4 produits tournent en carrousel devant un soleil turquoise.
// La vitrine suit légèrement le doigt ou la souris, et l'étiquette de prix change
// avec le produit qui passe devant. Image fixe si WebGL est absent
// ou si le visiteur a réduit les animations.
import * as THREE from "three";

const conteneur = document.querySelector("[data-vitrine3d]");
const etiquette = conteneur?.querySelector(".prix-vedette");
const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const PRODUITS = [
  { photo: "chemise", nom: "Chemise Urban", prix: "15 000 FCFA" },
  { photo: "sneakers", nom: "Sneakers Street", prix: "25 000 FCFA" },
  { photo: "cabas", nom: "Sac Daily", prix: "12 000 FCFA" },
  { photo: "tee", nom: "T-shirt Essential", prix: "8 000 FCFA" },
];

function webglOk() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

// Carte photo aux coins arrondis (format 4:5)
function carte(texture) {
  const w = 1.6, h = 2, r = 0.12;
  const f = new THREE.Shape();
  f.moveTo(-w / 2 + r, -h / 2);
  f.lineTo(w / 2 - r, -h / 2); f.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  f.lineTo(w / 2, h / 2 - r); f.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  f.lineTo(-w / 2 + r, h / 2); f.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  f.lineTo(-w / 2, -h / 2 + r); f.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const geo = new THREE.ShapeGeometry(f, 12);
  // Coordonnées de texture : la photo couvre toute la carte
  const pos = geo.attributes.position, uv = [];
  for (let i = 0; i < pos.count; i++) uv.push(pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  const face = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: texture }));
  // Face avant seulement : les cartes de dos ne cachent pas le soleil
  const groupe = new THREE.Group();
  groupe.add(face);
  face.castShadow = true;
  return groupe;
}

function lancer() {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  conteneur.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();

  // Soleil turquoise (disque + anneau), qui reçoit l'ombre des cartes
  const soleil = new THREE.Mesh(new THREE.CircleGeometry(1.9, 96), new THREE.MeshStandardMaterial({ color: "#19c2b0", roughness: 0.95 }));
  soleil.position.set(0, 0.2, -2.2);
  soleil.receiveShadow = true;
  scene.add(soleil);
  const anneau = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.44, 128), new THREE.MeshBasicMaterial({ color: "#19c2b0" }));
  anneau.position.copy(soleil.position).setZ(-2.21);
  scene.add(anneau);
  const cle = new THREE.DirectionalLight("#ffffff", 2.2);
  cle.position.set(-1.5, 3, 6);
  cle.castShadow = true;
  cle.shadow.mapSize.set(1024, 1024);
  cle.shadow.radius = 8;
  Object.assign(cle.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  scene.add(cle, new THREE.AmbientLight("#ffffff", 0.9));

  // Carrousel : les cartes sur un cercle, toujours tournées vers l'extérieur
  const chargeur = new THREE.TextureLoader();
  const carrousel = new THREE.Group();
  carrousel.position.y = 0.15;
  scene.add(carrousel);
  const rayon = 1.55, n = PRODUITS.length;
  PRODUITS.forEach((p, i) => {
    const tex = chargeur.load(`assets/photos/${p.photo}.jpg`);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const c = carte(tex);
    const a = (i / n) * Math.PI * 2;
    c.position.set(Math.sin(a) * rayon, 0, Math.cos(a) * rayon);
    c.rotation.y = a;
    carrousel.add(c);
  });

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.8, 8.6);
  camera.lookAt(0, 0.1, 0);
  const taille = () => {
    const w = conteneur.clientWidth, h = conteneur.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(taille).observe(conteneur);
  taille();

  let cible = 0, actuel = 0, visible = true, devant = -1;
  window.addEventListener("pointermove", (e) => { cible = (e.clientX / window.innerWidth - 0.5) * 2; }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(conteneur);

  // Rotation par paliers : chaque produit s'arrête un instant face au visiteur
  const pas = (Math.PI * 2) / n, duree = 3.2;
  const horloge = new THREE.Clock();
  (function image() {
    requestAnimationFrame(image);
    if (!visible) return;
    const t = horloge.getElapsedTime();
    const cycle = t / duree, k = cycle % 1;
    const glisse = THREE.MathUtils.smootherstep(k, 0.62, 1);
    const angle = (Math.floor(cycle) + glisse) * pas;
    actuel += (cible - actuel) * 0.05;
    carrousel.rotation.y = -angle + actuel * 0.25;
    carrousel.rotation.x = Math.sin(t * 0.6) * 0.03;
    soleil.position.x = actuel * -0.15;

    const i = Math.round(angle / pas) % n;
    if (i !== devant && etiquette) {
      devant = i;
      etiquette.innerHTML = `${PRODUITS[i].nom}<b>${PRODUITS[i].prix}</b>`;
    }
    renderer.render(scene, camera);
  })();
  conteneur.classList.add("is-3d");
}

if (conteneur && !calme && webglOk()) {
  try { lancer(); } catch (err) { console.warn("3D indisponible", err); }
}
