/* ==========================================================================
   ARCADE STYLE — favorites.js
   Gestion des favoris (localStorage) + affichage de favoris.html
   ========================================================================== */
window.Favorites = (function () {
  var KEY = "arcade_favorites";

  function ids() {
    try {
      var list = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }

  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("arcade:favs"));
  }

  function has(id) { return ids().indexOf(id) !== -1; }

  /* Ajoute ou retire un favori. Retourne true si le produit est désormais en favori. */
  function toggle(id) {
    var list = ids();
    var i = list.indexOf(id);
    if (i === -1) { list.push(id); } else { list.splice(i, 1); }
    write(list);
    return i === -1;
  }

  function count() { return ids().length; }

  return { ids: ids, has: has, toggle: toggle, count: count };
})();

/* ----- Page favoris.html ----- */
document.addEventListener("DOMContentLoaded", function () {
  var grid = document.getElementById("favorites-grid");
  if (!grid) return;
  var empty = document.getElementById("favorites-empty");
  var summary = document.getElementById("favorites-count");

  function render() {
    var list = Favorites.ids()
      .map(function (id) { return ArcadeStore.byId(id); })
      .filter(Boolean);

    grid.innerHTML = list.map(function (p) { return ArcadeUI.productCard(p); }).join("");
    ArcadeUI.observe(grid);
    if (empty) empty.hidden = list.length > 0;
    grid.hidden = list.length === 0;
    if (summary) summary.textContent = list.length + (list.length > 1 ? " pièces enregistrées" : " pièce enregistrée");
    ArcadeUI.refreshFavButtons();
  }

  render();
  // Quand un favori est retiré depuis la page, la grille se met à jour.
  document.addEventListener("arcade:favs", render);
});
