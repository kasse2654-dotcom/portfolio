# Portfolio · Moussa Kassé

Portfolio personnel : développeur web junior et designer graphique à Dakar.

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- Transitions entre pages (View Transitions), défilement fluide (Lenis)
- Scène 3D d'accueil liée au défilement (three.js, `src/scene/horizon.ts`), chargée après le texte, avec images fixes de secours
- Contenu modifiable dans l'espace administrateur `/keystatic` (ou `/admin`), stocké dans `contenu/` (JSON) et `public/images/`

## Lancer en local

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000.

Polices Archivo et Inter sous licence SIL Open Font License (voir `src/fonts`).
