/* Petites flèches dessinées (remplacent les caractères ↗ → ←) */
export function Fleche({ sens = "diag", className = "" }: { sens?: "diag" | "droite" | "gauche" | "haut"; className?: string }) {
  const rot = { diag: 0, droite: 45, gauche: 225, haut: -45 }[sens];
  return (
    <svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" aria-hidden className={className} style={{ transform: `rotate(${rot}deg)` }}>
      <path d="M5 11 11 5M6 5h5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
