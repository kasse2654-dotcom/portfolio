/* ==========================================================================
   ARCADE STYLE — catalogue.js
   Pages liste : boutique.html (all), nouveautes.html (new), promotions.html (sale)
   + sections dynamiques de l'accueil (home).
   Le mode est défini par l'attribut data-catalogue de la balise <body>.
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var mode = document.body.getAttribute("data-catalogue");
  if (!mode) return;
  if (mode === "home") { initHome(); } else { initShop(mode); }

  /* Prix réellement payé (promo si elle existe). */
  function effective(p) { return p.salePrice ? p.salePrice : p.price; }

  function newestFirst(a, b) { return String(b.createdAt || "").localeCompare(String(a.createdAt || "")); }

  /* ---------------------------------------------------------------------
     ACCUEIL : « pièces du moment » + « nouveautés » avec filtres par catégorie
     --------------------------------------------------------------------- */
  function initHome() {
    var all = ArcadeStore.all();
    var featuredBox = document.getElementById("home-featured");
    var newBox = document.getElementById("home-new");
    var chipsBox = document.getElementById("home-chips");

    if (featuredBox) {
      var featured = all.filter(function (p) { return p.featured; }).slice(0, 4);
      if (featured.length < 4) {
        all.forEach(function (p) { if (featured.length < 4 && featured.indexOf(p) === -1) featured.push(p); });
      }
      featuredBox.innerHTML = featured.map(ArcadeUI.productCard).join("");
    }

    if (newBox && chipsBox) {
      var current = "all";
      chipsBox.innerHTML = '<button type="button" class="chip is-active" data-cat="all" aria-pressed="true">Tout</button>' +
        ArcadeStore.categories.map(function (c) {
          return '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="false">' + c.label + "</button>";
        }).join("");

      var drawNew = function () {
        var list = all.filter(function (p) { return p.isNew && (current === "all" || p.category === current); }).sort(newestFirst).slice(0, 4);
        newBox.innerHTML = list.length
          ? list.map(ArcadeUI.productCard).join("")
          : '<p class="empty-note">Aucune nouveauté dans cette catégorie pour le moment.</p>';
        ArcadeUI.observe(newBox);
        ArcadeUI.refreshFavButtons();
      };

      chipsBox.addEventListener("click", function (e) {
        var chip = e.target.closest(".chip");
        if (!chip) return;
        current = chip.getAttribute("data-cat");
        chipsBox.querySelectorAll(".chip").forEach(function (c) {
          var on = c === chip; c.classList.toggle("is-active", on); c.setAttribute("aria-pressed", on ? "true" : "false");
        });
        drawNew();
      });
      drawNew();
    }

    ArcadeUI.observe(document);
    ArcadeUI.refreshFavButtons();
  }

  /* ---------------------------------------------------------------------
     BOUTIQUE / NOUVEAUTÉS / PROMOTIONS : recherche, filtres, tri
     --------------------------------------------------------------------- */
  function initShop(mode) {
    var filtersBox = document.getElementById("filters");
    var grid = document.getElementById("product-grid");
    var noResults = document.getElementById("no-results");
    var countEl = document.getElementById("result-count");
    if (!filtersBox || !grid) return;

    // Produits de base selon la page
    var base = ArcadeStore.all().filter(function (p) {
      if (mode === "new") return p.isNew;
      if (mode === "sale") return !!p.salePrice;
      return true;
    });

    // Valeurs de tailles / couleurs réellement présentes dans les données
    function uniq(field) {
      var out = [];
      base.forEach(function (p) { (p[field] || []).forEach(function (v) { if (out.indexOf(v) === -1) out.push(v); }); });
      return out;
    }
    var sizes = uniq("sizes");
    var colors = uniq("colors");
    var params = new URLSearchParams(window.location.search);
    var initialCat = params.get("cat") || "all";
    var initialQ = params.get("q") || "";

    var catRadios = '<label class="chip-radio"><input type="radio" name="cat" value="all"' + (initialCat === "all" ? " checked" : "") + "><span>Toutes</span></label>" +
      ArcadeStore.categories.map(function (c) {
        return '<label class="chip-radio"><input type="radio" name="cat" value="' + c.id + '"' + (initialCat === c.id ? " checked" : "") + "><span>" + c.label + "</span></label>";
      }).join("");

    function options(list, label) {
      return '<option value="">' + label + "</option>" + list.map(function (v) {
        return '<option value="' + ArcadeUI.esc(v) + '">' + ArcadeUI.esc(v) + "</option>";
      }).join("");
    }

    filtersBox.innerHTML =
      '<form id="filter-form" class="filters" novalidate>' +
        '<div class="field"><label for="f-q">Rechercher</label><input type="search" id="f-q" name="q" placeholder="Nom du produit" value="' + ArcadeUI.esc(initialQ) + '"></div>' +
        '<fieldset class="field"><legend>Catégorie</legend><div class="chip-group">' + catRadios + "</div></fieldset>" +
        '<div class="field field--row"><div><label for="f-min">Prix min (FCFA)</label><input type="number" id="f-min" name="min" min="0" step="1000" inputmode="numeric" placeholder="0"></div>' +
        '<div><label for="f-max">Prix max (FCFA)</label><input type="number" id="f-max" name="max" min="0" step="1000" inputmode="numeric" placeholder="100 000"></div></div>' +
        (sizes.length ? '<div class="field"><label for="f-size">Taille</label><select id="f-size" name="size">' + options(sizes, "Toutes les tailles") + "</select></div>" : "") +
        (colors.length ? '<div class="field"><label for="f-color">Couleur</label><select id="f-color" name="color">' + options(colors, "Toutes les couleurs") + "</select></div>" : "") +
        '<div class="field"><label for="f-sort">Trier par</label><select id="f-sort" name="sort">' +
          '<option value="new">Nouveautés</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option></select></div>' +
        '<button type="button" class="btn btn--ghost btn--block" id="f-reset">Réinitialiser les filtres</button>' +
      "</form>";

    var form = document.getElementById("filter-form");
    form.addEventListener("submit", function (e) { e.preventDefault(); });

    function apply() {
      var q = form.elements.q.value.trim().toLowerCase();
      var cat = form.querySelector('input[name="cat"]:checked').value;
      var min = parseInt(form.elements.min.value, 10);
      var max = parseInt(form.elements.max.value, 10);
      var size = form.elements.size ? form.elements.size.value : "";
      var color = form.elements.color ? form.elements.color.value : "";
      var sort = form.elements.sort.value;

      var list = base.filter(function (p) {
        var price = effective(p);
        if (q && (p.name + " " + p.ref + " " + p.description).toLowerCase().indexOf(q) === -1) return false;
        if (cat !== "all" && p.category !== cat) return false;
        if (!isNaN(min) && price < min) return false;
        if (!isNaN(max) && price > max) return false;
        if (size && (p.sizes || []).indexOf(size) === -1) return false;
        if (color && (p.colors || []).indexOf(color) === -1) return false;
        return true;
      });

      list.sort(function (a, b) {
        if (sort === "asc") return effective(a) - effective(b);
        if (sort === "desc") return effective(b) - effective(a);
        return newestFirst(a, b);
      });

      grid.innerHTML = list.map(ArcadeUI.productCard).join("");
      grid.hidden = list.length === 0;
      noResults.hidden = list.length > 0;
      countEl.textContent = list.length + (list.length > 1 ? " produits" : " produit");
      ArcadeUI.observe(grid);
      ArcadeUI.refreshFavButtons();
    }

    form.addEventListener("input", apply);
    form.addEventListener("change", apply);

    function reset() {
      form.reset();
      form.querySelector('input[name="cat"][value="all"]').checked = true;
      apply();
    }
    document.getElementById("f-reset").addEventListener("click", reset);
    var resetInline = document.getElementById("no-results-reset");
    if (resetInline) resetInline.addEventListener("click", reset);

    // Bouton « filtres » sur mobile (panneau repliable)
    var toggle = document.getElementById("filters-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var open = filtersBox.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    apply();
  }
});
