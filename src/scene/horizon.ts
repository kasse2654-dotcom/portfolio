/*
 * SCÈNE 3D « HORIZON »
 * --------------------
 * Les spécialités de Moussa (marketing, e-commerce, contenu, vidéo, design, web) sont
 * dressées sur l'eau, en lettres de métal, devant le soleil. Le défilement fait
 * avancer la caméra : les mots s'écartent pour la laisser passer, puis la campagne
 * et les projets sortent de l'eau l'un après l'autre pendant que la nuit tombe.
 * La scène est en noir et blanc ; le soleil est la seule couleur.
 *
 * Ce fichier ne connaît pas React : il reçoit un canvas et la position de défilement.
 */
import {
  ACESFilmicToneMapping,
  BackSide,
  BoxGeometry,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  LinearFilter,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  ShapePath,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  VideoTexture,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CAPITALE, LETTRES } from "./lettres";

export type Ecran = {
  src: string;
  ratio: number;
  /** Composition à plusieurs écrans : largeur et position dans le groupe (13 unités de large) */
  l?: number;
  x?: number;
  y?: number;
  z?: number;
  /** Vidéo muette jouée sur l'écran quand la caméra est proche */
  video?: string;
};
/** Repère de défilement : `debut` et `fin` en pixels dans la section */
export type Etape = { debut: number; fin: number };

const CIEL = /* glsl */ `
  varying vec3 vDir;
  uniform float uNuit;
  uniform float uSoleil;
  uniform float uRayon;

  float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }

  void main() {
    vec3 d = normalize(vDir);
    float h = max(d.y, 0.);

    // Dégradé du ciel : gris clair à l'horizon, puis noir
    vec3 haut = mix(vec3(.007, .0072, .0078), vec3(.0016, .0016, .002), uNuit);
    vec3 milieu = mix(vec3(.042, .043, .046), vec3(.007, .0072, .008), uNuit);
    vec3 bas = mix(vec3(.30, .275, .25), vec3(.026, .027, .030), uNuit);
    float cote = pow(max(dot(normalize(vec3(d.x, 0., d.z)), vec3(0., 0., -1.)), 0.), 2.);
    vec3 c = mix(milieu, haut, smoothstep(.04, .55, h));
    c = mix(c, bas, exp(-h * 20.) * mix(.12, 1., cote) * .85);

    // Soleil et sa lueur
    vec3 s = normalize(vec3(0., uSoleil, -1.));
    float a = acos(clamp(dot(d, s), -1., 1.));
    float vif = 1. - smoothstep(.55, 1., uNuit);
    c += vec3(.50, .35, .22) * exp(-a * 9.) * .32 * vif;
    float bord = 1. - smoothstep(uRayon, uRayon + .002, a);
    vec3 disque = mix(vec3(.50, .24, .10), vec3(.78, .46, .24), smoothstep(-.06, .16, d.y - uSoleil + .05));
    c = mix(c, disque, bord * vif);

    // Étoiles, visibles quand la nuit tombe
    vec3 q = d * 170.;
    vec3 g = floor(q);
    float e = step(.9965, hash(g)) * smoothstep(.08, .4, h) * (1. - smoothstep(.05, .30, length(fract(q) - .5)));
    c += e * (.15 + .85 * hash(g + 7.)) * uNuit * vec3(.9);

    gl_FragColor = vec4(c, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const EAU = {
  name: "Eau",
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTemps: { value: 0 } },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vMonde;
    void main() {
      vUv = textureMatrix * vec4(position, 1.);
      vMonde = (modelMatrix * vec4(position, 1.)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform float uTemps;
    varying vec4 vUv;
    varying vec3 vMonde;

    float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float bruit(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3. - 2. * f);
      return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y);
    }
    float houle(vec2 p) {
      return bruit(p * vec2(.35, .9) + uTemps * vec2(.10, .32)) * .6
           + bruit(p * vec2(.9, 2.3) - uTemps * vec2(.22, .30)) * .28
           + bruit(p * vec2(2.4, 5.2) + uTemps * vec2(.3, .55)) * .12;
    }

    void main() {
      vec3 vue = cameraPosition - vMonde;
      float dist = length(vue);
      vec2 p = vMonde.xz;
      float n = houle(p);
      float pas = .12 + dist * .004;
      vec2 pente = vec2(houle(p + vec2(pas, 0.)) - n, houle(p + vec2(0., pas)) - n) / pas;
      float calme = 1. / (1. + dist * .035);

      vec2 uv = vUv.xy / vUv.w;
      uv += pente * vec2(.030, .085) * calme;
      vec3 reflet = texture2D(tDiffuse, clamp(uv, .002, .998)).rgb;

      vec3 normale = normalize(vec3(-pente.x * .35 * calme, 1., -pente.y * .35 * calme));
      float rasant = pow(1. - max(dot(normalize(vue), normale), 0.), 3.);
      vec3 c = mix(color, reflet, clamp(.16 + rasant * .84 + smoothstep(60., 400., dist), 0., 1.));
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

/** Spécialités affichées à l'accueil, chaque ligne étant ajustée à la même largeur */
const MOTS_LARGE = ["MARKETING", "E-COMMERCE", "CONTENU VIDÉO DESIGN WEB"];
const MOTS_ETROIT = ["MARKETING", "E-COMMERCE", "CONTENU VIDÉO", "DESIGN WEB"];
const LARGEUR_MOTS = 22;

/** Dresse les lignes de mots et les sépare en deux moitiés, gauche et droite */
function composerMots(lignes: string[]) {
  const moities: ExtrudeGeometry[][] = [[], []];
  let bas = 0;
  for (const ligne of [...lignes].reverse()) {
    const total = [...ligne].reduce((s, c) => s + LETTRES[c].a, 0);
    const k = LARGEUR_MOTS / total;
    let x = -LARGEUR_MOTS / 2;
    for (const c of ligne) {
      const { a, t } = LETTRES[c];
      if (t) {
        const trace = new ShapePath();
        const m = t.split(" ");
        for (let i = 0; i < m.length; ) {
          const o = m[i++];
          const lire = () => Number(m[i++]) * k;
          if (o === "M") trace.moveTo(lire(), lire());
          else if (o === "L") trace.lineTo(lire(), lire());
          else if (o === "Q") trace.quadraticCurveTo(lire(), lire(), lire(), lire());
          else if (o === "C") trace.bezierCurveTo(lire(), lire(), lire(), lire(), lire(), lire());
        }
        const g = new ExtrudeGeometry(trace.toShapes(), { depth: 1.5, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.035, bevelSegments: 3, curveSegments: 7 });
        g.translate(x, bas, -0.75);
        moities[x + (a * k) / 2 < 0 ? 0 : 1].push(g);
      }
      x += a * k;
    }
    bas += CAPITALE * k + 0.55;
  }
  const geometries = moities.map((m) => {
    const g = mergeGeometries(m);
    m.forEach((x) => x.dispose());
    return g;
  });
  return { geometries, haut: bas - 0.55 };
}

const lisse = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export function creerHorizon(canvas: HTMLCanvasElement, ecrans: Ecran[][]) {
  const rendu = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  rendu.toneMapping = ACESFilmicToneMapping;
  rendu.toneMappingExposure = 1;

  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 1200);

  // --- Ciel ---
  const ciel = new Mesh(
    new SphereGeometry(900, 48, 32),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: { uNuit: { value: 0 }, uSoleil: { value: 0.09 }, uRayon: { value: 0.134 } },
      vertexShader: "varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: CIEL,
    }),
  );
  ciel.renderOrder = -1;
  scene.add(ciel);

  // --- Environnement reflété par le métal : ciel + grands panneaux de lumière ---
  const studio = new Scene();
  studio.add(new Mesh(ciel.geometry, ciel.material));
  const panneau = (couleur: string, force: number, l: number, h: number, pos: [number, number, number], biais = 0) => {
    const m = new Mesh(new PlaneGeometry(l, h), new MeshBasicMaterial({ color: new Color(couleur).multiplyScalar(force), side: BackSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    m.rotateY(Math.PI);
    m.rotateZ(biais);
    studio.add(m);
  };
  // Bandes lumineuses derrière la caméra : ce sont elles que les faces des lettres reflètent
  panneau("#6f7278", 1.5, 70, 14, [-30, 30, 60]);
  panneau("#ffffff", 6, 2.2, 60, [-19, 10, 60], 0.5);
  panneau("#9a9da3", 2.6, 7, 60, [-10, 10, 60], 0.5);
  panneau("#ffffff", 5, 1.2, 60, [15, 10, 60], 0.5);
  panneau("#9a9da3", 2.2, 9, 60, [24, 10, 60], 0.5);
  panneau("#ffffff", 4.5, 46, 5, [26, 44, 46]);
  panneau("#ffdcb8", 5, 10, 60, [70, 16, -18]);
  panneau("#ffdcb8", 5, 10, 60, [-70, 16, -18]);
  const pmrem = new PMREMGenerator(rendu);
  const cible = pmrem.fromScene(studio, 0.01, 0.1, 1200);
  scene.environment = cible.texture;
  pmrem.dispose();

  const soleil = new DirectionalLight("#ffe0c2", 3);
  soleil.position.set(0, 14, -60);
  scene.add(soleil);
  // Lumière de face, pour que les mots restent clairs et lisibles devant le soleil
  const face = new DirectionalLight("#ffffff", 3.2);
  face.position.set(-6, 9, 30);
  scene.add(face);

  // --- Les spécialités, en lettres de métal ---
  const metal = new MeshStandardMaterial({ color: "#ffffff", metalness: 0.82, roughness: 0.2, envMapIntensity: 1.15 });
  const mots = new Group();
  const moitieG = new Mesh(undefined, metal), moitieD = new Mesh(undefined, metal);
  mots.add(moitieG, moitieD);
  scene.add(mots);
  let hautMots = 8, formatMots = "";
  const dresser = (format: string) => {
    if (format === formatMots) return;
    formatMots = format;
    const { geometries, haut } = composerMots(format === "etroit" ? MOTS_ETROIT : MOTS_LARGE);
    moitieG.geometry.dispose();
    moitieD.geometry.dispose();
    [moitieG.geometry, moitieD.geometry] = geometries;
    hautMots = haut;
  };

  // --- Écrans des projets ---
  const textures = new TextureLoader();
  const cadre = new MeshStandardMaterial({ color: "#1c1c1f", metalness: 1, roughness: 0.3 });
  const filtrer = (t: Texture) => {
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = Math.min(8, rendu.capabilities.getMaxAnisotropy());
    t.minFilter = LinearFilter;
    t.generateMipmaps = false;
    return t;
  };
  const stations = ecrans.map((liste, i) => {
    const groupe = new Group();
    let haut = 0, bas = 0;
    const faces = liste.map((e) => {
      const l = e.l ?? 13, hE = l / e.ratio, x = e.x ?? 0, y = e.y ?? 0, z = e.z ?? 0;
      haut = Math.max(haut, y + hE / 2);
      bas = Math.min(bas, y - hE / 2);
      const face = new MeshBasicMaterial({ color: 0x000000, toneMapped: false });
      textures.load(e.src, (t) => {
        if (arrete || face.map) return t.dispose();
        face.map = filtrer(t);
        face.needsUpdate = true;
      });
      const plan = new Mesh(new PlaneGeometry(l, hE), face);
      plan.position.set(x, y, z + 0.23);
      const dos = new Mesh(new BoxGeometry(l + 0.36, hE + 0.36, 0.44), cadre);
      dos.position.set(x, y, z);
      groupe.add(dos, plan);
      return { face, source: e.video, film: undefined as HTMLVideoElement | undefined };
    });
    groupe.visible = false;
    scene.add(groupe);
    return { groupe, faces, h: 2 * Math.max(haut, -bas), cote: i % 2 === 0 ? 1 : -1 };
  });

  // Les vidéos ne se chargent et ne jouent que lorsque leur écran est visible
  const jouer = (f: (typeof stations)[number]["faces"][number], actif: boolean) => {
    if (!f.source) return;
    if (!f.film && actif) {
      const v = document.createElement("video");
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.src = f.source;
      f.film = v;
      v.addEventListener("playing", () => {
        if (arrete) return;
        f.face.map?.dispose();
        f.face.map = filtrer(new VideoTexture(v));
        f.face.needsUpdate = true;
      }, { once: true });
    }
    if (f.film && f.film.paused === actif) {
      if (actif) f.film.play().catch(() => {});
      else f.film.pause();
    }
  };

  // --- Océan ---
  const eau = new Reflector(new PlaneGeometry(1800, 1800), { color: new Color(0.003, 0.0032, 0.0036), textureWidth: 512, textureHeight: 512, clipBias: 0.002, multisample: 2, shader: EAU });
  eau.rotation.x = -Math.PI / 2;
  scene.add(eau);
  const uEau = (eau.material as ShaderMaterial).uniforms;

  // --- État ---
  let largeur = 1, hauteur = 1, ratioPx = 1, etroit = false, recul = 26, echelle = 1, pas = 40, distance = 20;
  let defilement = 0, etapes: Etape[] = [], visible = true, arrete = false, id = 0;
  const souris = new Vector2(), sourisDouce = new Vector2();
  const pos = new Vector3(), cibleVue = new Vector3(), posDouce = new Vector3(), vueDouce = new Vector3();
  let progres = 0, premier = true;

  const placer = () => {
    stations.forEach((s, i) => {
      s.groupe.scale.setScalar(echelle);
      s.groupe.position.set(etroit ? 0 : s.cote * 6, 0, -pas * (i + 1));
    });
  };

  function taille(l: number, h: number, dpr: number) {
    largeur = l; hauteur = h;
    ratioPx = Math.min(dpr, l < 768 ? 1.5 : 1.75);
    const aspect = l / h;
    etroit = aspect < 1;
    dresser(etroit ? "etroit" : "large");
    camera.aspect = aspect;
    const demi = Math.tan(MathUtils.degToRad(19));
    recul = Math.max(23, LARGEUR_MOTS / 2 / (demi * aspect * (etroit ? 0.92 : 0.8)));
    (ciel.material as ShaderMaterial).uniforms.uRayon.value = etroit ? 0.092 : 0.134;
    echelle = etroit ? 0.6 : 1;
    distance = etroit ? (13.4 * echelle) / (2 * demi * aspect * 0.92) : Math.max(23, 13 / (2 * demi * aspect * 0.47));
    pas = distance + (etroit ? 22 : 24);
    camera.updateProjectionMatrix();
    rendu.setPixelRatio(ratioPx);
    rendu.setSize(l, h, false);
    const r = Math.min(1, 900 / Math.max(l, h)) * 0.9;
    eau.getRenderTarget().setSize(Math.round(l * r), Math.round(h * r));
    placer();
    premier = true;
  }

  // Position de la caméra à un arrêt : 0 = accueil, 1…n = projets
  function pose(n: number, avance: number, p: Vector3, v: Vector3) {
    if (n === 0) {
      p.set(0, 2.1, recul - avance * 3);
      v.set(0, etroit ? hautMots * 0.36 : 3.9, 0);
      return;
    }
    const s = stations[n - 1];
    const z = s.groupe.position.z + distance - avance * 1.6;
    const y = (s.h * echelle) / 2 + 0.9;
    p.set(etroit ? 0 : s.cote * 0.6, y * 0.72 + 0.4, z);
    v.set(p.x, y * (etroit ? 0.62 : 0.86), s.groupe.position.z);
  }

  const a1 = new Vector3(), a2 = new Vector3(), b1 = new Vector3(), b2 = new Vector3();
  function calculer() {
    let n = 0;
    while (n < etapes.length - 1 && defilement >= etapes[n + 1].debut) n++;
    const e = etapes[n] ?? { debut: 0, fin: 1 };
    const avance = MathUtils.clamp((defilement - e.debut) / Math.max(1, e.fin - e.debut), 0, 1);
    pose(n, avance, a1, a2);
    const suite = etapes[n + 1];
    let t = 0;
    if (suite && defilement > e.fin) {
      t = (defilement - e.fin) / Math.max(1, suite.debut - e.fin);
      const k = lisse(MathUtils.clamp(t, 0, 1));
      pose(n + 1, 0, b1, b2);
      a1.lerp(b1, k);
      // Entre les mots, la caméra reste bien au centre
      if (n === 0) a1.x *= k > 0.75 ? (k - 0.75) * 4 : 0;
      a2.lerp(b2, k);
      t = k;
    }
    pos.copy(a1);
    cibleVue.copy(a2);
    progres = n + t;
  }

  const horloge = { avant: performance.now(), temps: 0 };
  let lents = 0, mesures = 0;

  function image(maintenant: number) {
    id = 0;
    if (arrete || !visible) return;
    id = requestAnimationFrame(image);
    const reel = (maintenant - horloge.avant) / 1000;
    const dt = Math.min(0.05, reel);
    horloge.avant = maintenant;
    horloge.temps += dt;

    // Appareil modeste : on baisse la définition plutôt que la fluidité
    if (reel < 0.5 && mesures < 400) {
      mesures++;
      if (reel > 0.03) lents++;
      if (lents > 25 && ratioPx > 0.8) {
        ratioPx = Math.max(0.8, ratioPx * 0.75);
        rendu.setPixelRatio(ratioPx);
        rendu.setSize(largeur, hauteur, false);
        lents = 0;
        mesures = 0;
      }
    }
    dessiner(dt);
  }

  function dessiner(dt: number) {
    calculer();
    const k = premier ? 1 : 1 - Math.exp(-dt * 7);
    posDouce.lerp(pos, k);
    vueDouce.lerp(cibleVue, k);
    sourisDouce.lerp(souris, premier ? 1 : 1 - Math.exp(-dt * 3));
    premier = false;

    camera.position.copy(posDouce);
    const libre = progres < 0.15 ? 1 : 0.35;
    camera.position.x += sourisDouce.x * 1.5 * libre;
    camera.position.y = Math.max(0.5, camera.position.y - sourisDouce.y * 0.5 * libre + Math.sin(horloge.temps * 0.5) * 0.05);
    camera.lookAt(vueDouce);
    // L'horizon remonte pour laisser la place au texte (à l'accueil sur ordinateur, partout sur téléphone)
    const remonte = etroit ? 0.13 : MathUtils.lerp(0.12, 0.06, MathUtils.clamp(progres, 0, 1));
    camera.setViewOffset(largeur, hauteur, 0, hauteur * remonte, largeur, hauteur);

    const total = Math.max(1, stations.length);
    const nuit = MathUtils.smoothstep(progres, 0.35, Math.min(2.4, total));
    const u = (ciel.material as ShaderMaterial).uniforms;
    u.uNuit.value = nuit;
    u.uSoleil.value = 0.085 - MathUtils.smoothstep(progres, 0.2, 1.9) * 0.3;
    ciel.position.set(camera.position.x, 0, camera.position.z);
    eau.position.set(Math.round(camera.position.x), 0, Math.round(camera.position.z));
    uEau.uTemps.value = horloge.temps;
    scene.environmentIntensity = 1 - nuit * 0.55;
    soleil.intensity = 3 * (1 - nuit);
    face.intensity = 3.2 * (1 - nuit);
    mots.visible = camera.position.z > -4;
    // Les mots s'ouvrent comme deux portes devant la caméra
    const ouvre = lisse(MathUtils.clamp(progres / 0.5, 0, 1)) * (etroit ? 7 : 11);
    moitieG.position.x = -ouvre;
    moitieD.position.x = ouvre;

    stations.forEach((s, i) => {
      // Chaque écran sort de l'eau à l'approche de la caméra
      const d = progres - i;
      const sortie = lisse(MathUtils.clamp((d - 0.3) / 0.6, 0, 1));
      const derriere = camera.position.z < s.groupe.position.z + 1;
      s.groupe.visible = sortie > 0.001 && !derriere;
      s.faces.forEach((f) => jouer(f, s.groupe.visible && Math.abs(progres - i - 1) < 0.8));
      if (!s.groupe.visible) return;
      const haut = (s.h * echelle) / 2 + 0.9;
      s.groupe.position.y = MathUtils.lerp(-haut - 0.5, haut, sortie) + Math.sin(horloge.temps * 0.7 + i) * 0.06;
      s.groupe.rotation.y = (etroit ? 0 : -s.cote * 0.24) * (1 + (1 - sortie) * 1.5) + sourisDouce.x * 0.05;
      s.groupe.rotation.x = -(1 - sortie) * 0.25 + sourisDouce.y * 0.03;
      s.faces.forEach(({ face }) => face.color.setScalar(face.map ? 0.15 + 0.85 * sortie : 0.02));
    });
    rendu.render(scene, camera);
  }

  const lancer = () => {
    if (!id && visible && !arrete) {
      horloge.avant = performance.now();
      id = requestAnimationFrame(image);
    }
  };

  return {
    taille,
    lancer,
    defiler(y: number) { defilement = y; },
    etapes(e: Etape[]) { etapes = e; },
    pointer(x: number, y: number) { souris.set(x, y); },
    afficher(v: boolean) {
      visible = v;
      if (v) lancer();
      else stations.forEach((s) => s.faces.forEach((f) => f.film?.pause()));
    },
    detruire() {
      arrete = true;
      cancelAnimationFrame(id);
      stations.forEach((s) => s.faces.forEach((f) => {
        f.film?.pause();
        f.film?.removeAttribute("src");
      }));
      scene.traverse((o) => {
        if (o instanceof Mesh) {
          o.geometry.dispose();
          const m = o.material as MeshBasicMaterial;
          m.map?.dispose();
          m.dispose();
        }
      });
      eau.getRenderTarget().dispose();
      cible.dispose();
      rendu.dispose();
    },
  };
}
