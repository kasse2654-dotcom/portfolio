// ARCADE STYLE · modèles 3D des produits (three.js)
// Chaque fonction renvoie un THREE.Group centré, avec ses pièces nommées.
// Utilisé par le studio (visuels produits) et par l'accueil (sneaker interactive).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const C = {
  lime: "#c6ff3d",
  noir: "#17181b",
  anthracite: "#3a3c41",
  olive: "#3f4632",
  blanc: "#ece8df",
  sable: "#c9b896",
  gris: "#6c6f75",
  metal: "#b9bcc2",
};

// ---------- Matières ----------
export function tissu(color, opts = {}) {
  const c = new THREE.Color(color);
  return new THREE.MeshPhysicalMaterial({
    color: c,
    roughness: opts.roughness ?? 0.86,
    sheen: 1,
    sheenRoughness: 0.55,
    sheenColor: c.clone().lerp(new THREE.Color("#ffffff"), 0.35),
    ...opts,
  });
}
export const cuir = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 });
export const gomme = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.92 });
export const mousse = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.7, clearcoat: 0.1 });
export const metal = (color = C.metal) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: 0.28 });
export const verre = () => new THREE.MeshPhysicalMaterial({ color: "#0d0f12", roughness: 0.08, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03 });

// ---------- Outils ----------
function forme(points, smooth = true, r = 0.1) {
  // Contour fermé ; si smooth, chaque coin est arrondi d'un rayon r (raccord doux).
  const s = new THREE.Shape();
  const n = points.length;
  if (!smooth) {
    s.moveTo(...points[0]);
    for (let i = 1; i < n; i++) s.lineTo(...points[i]);
    s.closePath();
    return s;
  }
  const P = points.map(([x, y]) => new THREE.Vector2(x, y));
  const coin = (i) => {
    const p = P[i], a = P[(i - 1 + n) % n], b = P[(i + 1) % n];
    const da = a.clone().sub(p), db = b.clone().sub(p);
    const ra = Math.min(r, da.length() / 2), rb = Math.min(r, db.length() / 2);
    return [p.clone().add(da.setLength(ra)), p, p.clone().add(db.setLength(rb))];
  };
  const c0 = coin(0);
  s.moveTo(c0[2].x, c0[2].y);
  for (let i = 1; i <= n; i++) {
    const [avant, p, apres] = coin(i % n);
    s.lineTo(avant.x, avant.y);
    s.quadraticCurveTo(p.x, p.y, apres.x, apres.y);
  }
  return s;
}
function symetrique(demi) {
  // demi : points côté droit, du bas au centre vers le haut au centre (x >= 0)
  const gauche = demi.slice().reverse().map(([x, y]) => [-x, y]);
  return [...demi, ...gauche];
}
function extrude(shape, depth, bevel = 0.06, segments = 6) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.9,
    bevelSegments: segments, curveSegments: 28, steps: 1,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}
function mesh(geo, mat, name) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  if (name) m.name = name;
  return m;
}
function tube(points, radius, mat, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed);
  return mesh(new THREE.TubeGeometry(curve, 96, radius, 14, closed), mat);
}
function rib(geo, amount, freq) {
  // Côtes verticales (bonnet, poignets) : déforme le rayon selon l'angle
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const a = Math.atan2(v.z, v.x), k = 1 + amount * Math.cos(a * freq);
    p.setXYZ(i, v.x * k, v.y, v.z * k);
  }
  geo.computeVertexNormals();
  return geo;
}

// ---------- Vêtements (vus de face, légère épaisseur) ----------
function haut({ couleur, manches = "longues", col = "rond", capuche = false, poche = false, zip = false, boutons = false, longueur = 1.3 }) {
  const g = new THREE.Group();
  const mat = tissu(couleur);
  const bas = -longueur;
  const demi = manches === "longues"
    ? [[0, bas], [0.98, bas], [1.0, 0.3], [1.5, -0.98], [1.86, -0.86], [1.32, 0.86], [0.52, 1.06], [0.28, 0.9], [0, 0.76]]
    : manches === "courtes"
      ? [[0, bas], [1.0, bas], [1.02, 0.32], [1.48, 0.08], [1.7, 0.42], [1.24, 0.98], [0.5, 1.08], [0.28, 0.94], [0, 0.82]]
      : [[0, bas], [1.06, bas], [1.08, 0.3], [1.62, 0.02], [1.84, 0.4], [1.3, 1.0], [0.52, 1.08], [0.3, 0.94], [0, 0.84]];
  const corps = mesh(extrude(forme(symetrique(demi)), 0.34, 0.09, 8), mat, "corps");
  g.add(corps);

  const fonce = tissu(new THREE.Color(couleur).multiplyScalar(0.82));
  // Bord-côte en bas
  const ourlet = mesh(new RoundedBoxGeometry(1.98, 0.16, 0.5, 4, 0.07), fonce);
  ourlet.position.set(0, bas + 0.02, 0);
  g.add(ourlet);
  if (manches === "longues") {
    for (const s of [1, -1]) {
      const poignet = mesh(new RoundedBoxGeometry(0.42, 0.14, 0.44, 4, 0.06), fonce);
      poignet.position.set(1.68 * s, -0.93, 0);
      poignet.rotation.z = -0.36 * s;
      g.add(poignet);
    }
  }
  if (capuche) {
    const cap = mesh(extrude(forme([[-0.62, 0.72], [0.62, 0.72], [0.66, 1.42], [0.3, 1.72], [-0.3, 1.72], [-0.66, 1.42]], true, 0.32), 0.5, 0.12, 8), mat, "capuche");
    cap.position.z = -0.14;
    g.add(cap);
    const bord = tube([[-0.5, 0.8, 0.3], [-0.56, 1.3, 0.24], [0, 1.58, 0.2], [0.56, 1.3, 0.24], [0.5, 0.8, 0.3]], 0.07, fonce);
    g.add(bord);
    for (const s of [1, -1]) g.add(tube([[0.14 * s, 0.84, 0.3], [0.16 * s, 0.4, 0.33], [0.13 * s, 0.05, 0.34]], 0.022, tissu(C.blanc)));
  } else if (col === "rond") {
    const tour = tube([[-0.5, 1.06, 0.12], [-0.28, 0.86, 0.24], [0, 0.8, 0.26], [0.28, 0.86, 0.24], [0.5, 1.06, 0.12]], 0.06, fonce);
    g.add(tour);
  } else if (col === "chemise") {
    for (const s of [1, -1]) {
      const pan = mesh(extrude(forme([[0.02 * s, 0.78], [0.46 * s, 1.06], [0.36 * s, 1.16], [0.02 * s, 0.96]], false), 0.03, 0.03, 3), tissu(couleur));
      pan.position.z = 0.24;
      pan.rotation.x = -0.12;
      g.add(pan);
    }
  }
  if (poche) {
    const p = mesh(extrude(forme([[-0.62, -1.08], [0.62, -1.08], [0.5, -0.42], [-0.5, -0.42]], true, 0.12), 0.04, 0.04, 4), mat);
    p.position.z = 0.24;
    g.add(p);
  }
  if (zip || boutons) {
    const bande = mesh(new THREE.BoxGeometry(0.05, 1.86 - (1.3 - longueur), 0.04), zip ? metal("#8d9096") : fonce);
    bande.position.set(0, (0.78 + bas) / 2, 0.27);
    g.add(bande);
    if (boutons) {
      for (let i = 0; i < 5; i++) {
        const b = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 24), mousse(C.blanc));
        b.rotation.x = Math.PI / 2;
        b.position.set(0, 0.62 - i * ((0.62 - bas) / 5), 0.3);
        g.add(b);
      }
    }
  }
  return g;
}

export const hoodie = (couleur = C.noir) => haut({ couleur, capuche: true, poche: true });
export const tshirt = (couleur = C.blanc) => haut({ couleur, manches: "courtes", longueur: 1.25 });
export const chemise = (couleur = C.blanc) => haut({ couleur, manches: "boxy", col: "chemise", boutons: true, longueur: 1.15 });
export function vesteCoach(couleur = C.olive) {
  const g = haut({ couleur, col: "chemise", zip: true, longueur: 1.2 });
  // Pressions blanches sur la patte
  for (let i = 0; i < 4; i++) {
    const b = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 24), metal(C.blanc));
    b.rotation.x = Math.PI / 2;
    b.position.set(0.1, 0.55 - i * 0.42, 0.3);
    g.add(b);
  }
  return g;
}

export function cargo(couleur = C.anthracite) {
  const g = new THREE.Group();
  const mat = tissu(couleur);
  const demi = [[0, 0.32], [0.08, -1.7], [0.76, -1.7], [0.84, 1.18], [0, 1.18]];
  const s = new THREE.Shape();
  // Contour complet : jambe droite, entrejambe, jambe gauche
  const pts = [[-0.84, 1.18], [0.84, 1.18], [0.8, -1.7], [0.3, -1.7], [0, -0.05], [-0.3, -1.7], [-0.78, -1.7]];
  const f = forme(pts, true, 0.06);
  g.add(mesh(extrude(f, 0.38, 0.09, 8), mat, "corps"));
  const fonce = tissu(new THREE.Color(couleur).multiplyScalar(0.8));
  const taille = mesh(new RoundedBoxGeometry(1.74, 0.2, 0.52, 4, 0.08), fonce);
  taille.position.y = 1.12;
  g.add(taille);
  for (const sx of [1, -1]) {
    const poche = mesh(new RoundedBoxGeometry(0.46, 0.52, 0.12, 4, 0.05), mat);
    poche.position.set(0.5 * sx, -0.35, 0.27);
    poche.rotation.z = 0.03 * sx;
    g.add(poche);
    const rabat = mesh(new RoundedBoxGeometry(0.5, 0.14, 0.14, 4, 0.05), fonce);
    rabat.position.set(0.5 * sx, -0.08, 0.3);
    g.add(rabat);
    const chevillere = mesh(new RoundedBoxGeometry(0.5, 0.12, 0.5, 4, 0.05), fonce);
    chevillere.position.set(0.55 * sx, -1.62, 0);
    g.add(chevillere);
  }
  void demi;
  return g;
}

// ---------- Sneakers (profil extrudé sur la largeur) ----------
function galbe(geo, { bas = 0.3, hauteur = 1.0, pointe = 0.62, dessus = 0.42 } = {}) {
  // Donne une forme de chaussure : plus étroite vers la pointe et vers le haut
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const t = THREE.MathUtils.smoothstep(v.x, 0.2, 1.5);
    const h = THREE.MathUtils.clamp((v.y - bas) / hauteur, 0, 1);
    const k = (1 - (1 - pointe) * t) * (1 - (1 - dessus) * h * h);
    p.setZ(i, v.z * k);
  }
  geo.computeVertexNormals();
  return geo;
}
export function sneaker({ tige = C.noir, accent = C.lime, semelle = C.blanc, dessous = "#1c1d20", montante = false, lacets = C.blanc } = {}) {
  const g = new THREE.Group();
  g.name = "sneaker";
  const profil = montante
    ? [[-1.3, 0.32], [-1.42, 0.8], [-1.36, 1.56], [-1.12, 1.64], [-0.62, 1.5], [-0.22, 1.62], [0.1, 1.2], [0.6, 0.84], [1.14, 0.6], [1.44, 0.4], [1.4, 0.3]]
    : [[-1.3, 0.32], [-1.42, 0.72], [-1.34, 1.0], [-1.08, 1.02], [-0.62, 0.84], [-0.18, 1.04], [0.2, 0.96], [0.62, 0.8], [1.14, 0.6], [1.44, 0.4], [1.4, 0.3]];
  const upper = mesh(galbe(extrude(forme(profil, true, 0.2), 0.74, 0.13, 10), { hauteur: montante ? 1.4 : 0.85 }), tissu(tige, { roughness: 0.75 }), "tige");
  g.add(upper);
  // Ouverture du col (doublure sombre)
  const col = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 48), tissu("#101113"));
  col.scale.set(1.3, 1, 0.9);
  col.position.set(montante ? -0.82 : -0.86, montante ? 1.62 : 1.04, 0);
  col.rotation.z = montante ? 0.05 : 0.12;
  g.add(col);

  // Amorti (midsole) et semelle extérieure
  const mid = forme([[-1.46, 0.02], [1.5, 0.02], [1.58, 0.18], [1.44, 0.34], [-1.42, 0.34], [-1.52, 0.18]], true, 0.14);
  const midsole = mesh(galbe(extrude(mid, 0.86, 0.1, 6), { bas: 0, hauteur: 1, pointe: 0.7, dessus: 1 }), mousse(semelle), "amorti");
  g.add(midsole);
  const out = forme([[-1.44, -0.1], [1.48, -0.1], [1.54, 0.04], [-1.5, 0.04]], true, 0.05);
  const outsole = mesh(galbe(extrude(out, 0.88, 0.06, 4), { bas: 0, hauteur: 1, pointe: 0.7, dessus: 1 }), gomme(dessous), "semelle");
  g.add(outsole);

  // Bande d'accent sur les deux côtés
  const bandeForme = forme([[-0.95, 0.46], [-0.62, 0.46], [0.62, 0.84], [0.36, 0.88]], true, 0.06);
  for (const s of [1, -1]) {
    const b = mesh(extrude(bandeForme, 0.02, 0.025, 3), cuir(accent), "accent");
    b.position.z = s * 0.4;
    b.rotation.y = s * 0.12;
    g.add(b);
  }
  // Talon
  const talon = mesh(new RoundedBoxGeometry(0.18, montante ? 0.6 : 0.42, 0.5, 4, 0.07), cuir(accent), "accent");
  talon.position.set(-1.5, montante ? 1.0 : 0.66, 0);
  g.add(talon);

  // Lacets
  const lacetsG = new THREE.Group();
  lacetsG.name = "lacets";
  const n = montante ? 6 : 5;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const x = montante ? THREE.MathUtils.lerp(-0.3, 0.5, t) : THREE.MathUtils.lerp(-0.2, 0.55, t);
    const y = montante ? THREE.MathUtils.lerp(1.52, 0.98, t) : THREE.MathUtils.lerp(1.08, 0.9, t);
    const l = mesh(new THREE.CapsuleGeometry(0.04, 0.62, 6, 12), tissu(lacets));
    l.rotation.x = Math.PI / 2;
    l.position.set(x, y, 0);
    lacetsG.add(l);
  }
  g.add(lacetsG);

  // Languette
  const langue = mesh(new RoundedBoxGeometry(0.5, 0.18, 0.46, 4, 0.08), tissu(tige));
  langue.position.set(montante ? -0.36 : -0.3, montante ? 1.66 : 1.12, 0);
  langue.rotation.z = 0.35;
  g.add(langue);

  g.position.y = 0.1;
  return g;
}

// ---------- Accessoires ----------
export function casquette(couleur = C.noir, patch = C.lime) {
  const g = new THREE.Group();
  const couronne = mesh(new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), tissu(couleur));
  couronne.scale.set(1, 0.78, 1.08);
  g.add(couronne);
  const visiere = mesh(extrude(forme([[-0.92, 0], [0.92, 0], [0.7, 0.62], [0, 0.86], [-0.7, 0.62]], true, 0.45), 0.04, 0.03, 3), tissu(couleur));
  visiere.rotation.x = Math.PI / 2 - 0.12;
  visiere.position.set(0, 0.02, 0.78);
  g.add(visiere);
  const bouton = mesh(new THREE.SphereGeometry(0.07, 24, 16), tissu(couleur));
  bouton.position.y = 0.79;
  g.add(bouton);
  const p = mesh(new RoundedBoxGeometry(0.42, 0.22, 0.04, 3, 0.02), cuir(patch));
  p.position.set(0, 0.36, 1.0);
  p.rotation.x = -0.42;
  g.add(p);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const couture = tube(
      Array.from({ length: 9 }, (_, k) => {
        const t = 0.12 + (k / 8) * (Math.PI / 2 - 0.12);
        return [Math.cos(a) * Math.cos(t) * 1.005, Math.sin(t) * 0.785, Math.sin(a) * Math.cos(t) * 1.085];
      }),
      0.008, tissu(new THREE.Color(couleur).multiplyScalar(0.7)),
    );
    g.add(couture);
  }
  g.position.y = -0.3;
  return g;
}

export function bonnet(couleur = C.anthracite) {
  const g = new THREE.Group();
  const prof = [];
  for (let i = 0; i <= 24; i++) {
    const t = (i / 24) * (Math.PI / 2);
    prof.push(new THREE.Vector2(Math.cos(t) * 0.95 + 0.0001, Math.sin(t) * 1.15 + 0.35));
  }
  prof.unshift(new THREE.Vector2(0.95, 0));
  const dome = mesh(rib(new THREE.LatheGeometry(prof, 160), 0.018, 56), tissu(couleur));
  g.add(dome);
  const revers = mesh(rib(new THREE.CylinderGeometry(1.02, 1.02, 0.6, 160, 1, true), 0.025, 56), tissu(new THREE.Color(couleur).multiplyScalar(0.9)));
  revers.position.y = 0.12;
  revers.material.side = THREE.DoubleSide;
  g.add(revers);
  const etiquette = mesh(new RoundedBoxGeometry(0.36, 0.2, 0.03, 3, 0.01), cuir(C.lime));
  etiquette.position.set(0, 0.16, 1.04);
  g.add(etiquette);
  g.position.y = -0.7;
  return g;
}

export function lunettes() {
  const g = new THREE.Group();
  const verreF = forme([[-0.4, -0.26], [0.4, -0.26], [0.44, 0.18], [0.34, 0.3], [-0.38, 0.3], [-0.44, 0.16]], true, 0.16);
  const cadreExt = forme([[-0.5, -0.36], [0.5, -0.36], [0.54, 0.22], [0.42, 0.4], [-0.46, 0.4], [-0.54, 0.2]], true, 0.2);
  for (const s of [1, -1]) {
    const cadre = cadreExt.clone();
    cadre.holes.push(new THREE.Path(verreF.getPoints(40)));
    const c = mesh(extrude(cadre, 0.08, 0.03, 4), cuir(C.noir));
    c.position.x = 0.58 * s;
    g.add(c);
    const v = mesh(extrude(verreF, 0.02, 0.02, 3), verre());
    v.position.x = 0.58 * s;
    g.add(v);
    const branche = mesh(new RoundedBoxGeometry(0.06, 0.1, 1.7, 3, 0.025), cuir(C.noir));
    branche.position.set(1.1 * s, 0.24, -0.84);
    branche.rotation.y = 0.06 * s;
    g.add(branche);
  }
  const pont = mesh(new RoundedBoxGeometry(0.2, 0.09, 0.08, 3, 0.03), cuir(C.noir));
  pont.position.y = 0.24;
  g.add(pont);
  return g;
}

export function ceinture(couleur = C.noir) {
  const g = new THREE.Group();
  const bande = (r) => {
    const p = [new THREE.Vector2(r, -0.14), new THREE.Vector2(r + 0.06, -0.14), new THREE.Vector2(r + 0.06, 0.14), new THREE.Vector2(r, 0.14)];
    return mesh(new THREE.LatheGeometry(p, 120), tissu(couleur, { roughness: 0.7 }));
  };
  g.add(bande(0.5), bande(0.62), bande(0.74));
  const queue = mesh(new RoundedBoxGeometry(1.1, 0.06, 0.28, 3, 0.025), tissu(couleur, { roughness: 0.7 }));
  queue.position.set(0.55, -0.14 + 0.03, 0.82);
  queue.rotation.y = -0.15;
  g.add(queue);
  const boucle = forme([[-0.22, -0.2], [0.22, -0.2], [0.22, 0.2], [-0.22, 0.2]], false);
  boucle.holes.push(new THREE.Path(forme([[-0.15, -0.13], [0.15, -0.13], [0.15, 0.13], [-0.15, 0.13]], false).getPoints(4)));
  const b = mesh(extrude(boucle, 0.06, 0.02, 3), metal("#2a2b2e"));
  b.rotation.x = -Math.PI / 2;
  b.position.set(1.12, -0.05, 0.86);
  g.add(b);
  g.rotation.x = 0.5;
  return g;
}

export function sacBandouliere(couleur = C.noir) {
  const g = new THREE.Group();
  const corps = mesh(new RoundedBoxGeometry(1.7, 1.05, 0.5, 6, 0.2), cuir(couleur));
  g.add(corps);
  const rabat = mesh(new RoundedBoxGeometry(1.66, 0.62, 0.08, 6, 0.04), cuir(new THREE.Color(couleur).multiplyScalar(0.9)));
  rabat.position.set(0, 0.2, 0.27);
  g.add(rabat);
  const boucle = mesh(new RoundedBoxGeometry(0.26, 0.16, 0.06, 3, 0.02), metal());
  boucle.position.set(0, -0.08, 0.32);
  g.add(boucle);
  const sangle = tube([[-0.86, 0.1, 0], [-1.0, 1.0, -0.1], [-0.5, 1.9, -0.2], [0.5, 1.9, -0.2], [1.0, 1.0, -0.1], [0.86, 0.1, 0]], 0.045, tissu(C.noir, { roughness: 0.7 }));
  g.add(sangle);
  const logo = mesh(new RoundedBoxGeometry(0.4, 0.06, 0.02, 2, 0.01), cuir(C.lime));
  logo.position.set(0, 0.42, 0.32);
  g.add(logo);
  g.position.y = -0.4;
  return g;
}

export function sacADos(couleur = C.noir) {
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(1.36, 1.8, 0.66, 8, 0.3), tissu(couleur, { roughness: 0.68 })));
  const poche = mesh(new RoundedBoxGeometry(1.06, 0.78, 0.26, 6, 0.12), tissu(new THREE.Color(couleur).multiplyScalar(1.25), { roughness: 0.68 }));
  poche.position.set(0, -0.42, 0.36);
  g.add(poche);
  g.add(tube([[-0.55, 0.62, 0.34], [0, 0.78, 0.36], [0.55, 0.62, 0.34]], 0.02, metal("#55585e")));
  const anse = tube([[-0.22, 0.9, 0], [-0.16, 1.12, 0], [0.16, 1.12, 0], [0.22, 0.9, 0]], 0.04, tissu(C.noir));
  g.add(anse);
  for (const s of [1, -1]) {
    g.add(tube([[0.42 * s, 0.86, -0.36], [0.62 * s, 0.3, -0.5], [0.58 * s, -0.7, -0.46], [0.46 * s, -0.86, -0.36]], 0.07, tissu(C.noir, { roughness: 0.7 })));
  }
  const tirette = mesh(new RoundedBoxGeometry(0.08, 0.2, 0.04, 2, 0.015), cuir(C.lime));
  tirette.position.set(0.3, 0.55, 0.38);
  g.add(tirette);
  return g;
}

// ---------- Ajouts pour Dakar Style ----------
export function cabas(couleur = C.noir, etiquette = "#19c2b0") {
  const g = new THREE.Group();
  // Corps trapézoïdal (plus large en haut), légèrement souple
  const corpsF = forme([[-0.95, -1.0], [0.95, -1.0], [1.15, 0.7], [-1.15, 0.7]], true, 0.12);
  g.add(mesh(extrude(corpsF, 0.42, 0.1, 6), tissu(couleur, { roughness: 0.78 })));
  for (const z of [0.3, -0.3]) {
    g.add(tube([[-0.5, 0.68, z], [-0.48, 1.45, z], [0, 1.78, z], [0.48, 1.45, z], [0.5, 0.68, z]], 0.06, tissu(couleur, { roughness: 0.7 })));
  }
  const poche = mesh(new RoundedBoxGeometry(1.0, 0.62, 0.05, 3, 0.02), tissu(new THREE.Color(couleur).multiplyScalar(1.5), { roughness: 0.8 }));
  poche.position.set(0, -0.35, 0.29);
  g.add(poche);
  const tag = mesh(new RoundedBoxGeometry(0.36, 0.14, 0.04, 2, 0.015), cuir(etiquette));
  tag.position.set(0, 0.25, 0.31);
  g.add(tag);
  g.position.y = -0.2;
  return g;
}

export function cintre() {
  const g = new THREE.Group();
  const m = metal("#c9ccd1");
  g.add(tube([[0, 1.18, 0], [0, 1.42, 0], [0.16, 1.62, 0], [0.34, 1.5, 0], [0.26, 1.34, 0]], 0.03, m));
  g.add(tube([[0, 1.16, 0], [-1.25, 0.72, 0], [-1.32, 0.64, 0], [1.32, 0.64, 0], [1.25, 0.72, 0], [0, 1.16, 0]], 0.035, m));
  return g;
}

export function tshirtLiseret(couleur = C.noir, accent = "#19c2b0") {
  const g = tshirt(couleur);
  const l = mesh(new RoundedBoxGeometry(2.0, 0.07, 0.58, 3, 0.025), cuir(accent));
  l.position.set(0, -1.12, 0);
  g.add(l);
  return g;
}

export function chemisePoche(couleur = C.blanc) {
  const g = chemise(couleur);
  const p = mesh(new RoundedBoxGeometry(0.34, 0.38, 0.04, 3, 0.03), tissu(new THREE.Color(couleur).multiplyScalar(0.95)));
  p.position.set(0.48, 0.25, 0.27);
  g.add(p);
  return g;
}
