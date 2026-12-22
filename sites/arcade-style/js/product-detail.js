/* ==========================================================================
   ARCADE STYLE — product-detail.js
   Affiche la fiche de produit.html?id=XXX à partir de l'identifiant dans l'URL.
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var root = document.getElementById("product-root");
  if (!root) return;

  var U = ArcadeUI;
  var id = new URLSearchParams(window.location.search).get("id");
  var p = id ? ArcadeStore.byId(id) : null;
  var missing = document.getElementById("product-missing");

  if (!p) {
    root.hidden = true;
    missing.hidden = false;
    var relSection = document.getElementById("related-section");
    if (relSection) relSection.hidden = true;
    document.title = "Produit introuvable — ARCADE STYLE";
    return;
  }
  missing.hidden = true;

  /* SEO dynamique : titre et description propres à chaque produit */
  document.title = p.name + " — ARCADE STYLE";
  var meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", p.name + " : " + p.description.slice(0, 120) + "…");

  var images = (p.images && p.images.length) ? p.images : [""];
  var a = U.availability(p);
  var hasSizes = p.sizes && p.sizes.length;
  var hasColors = p.colors && p.colors.length;
  var inStock = p.stock > 0;

  function choice(name, list) {
    return list.map(function (v, i) {
      var inputId = name + "-" + i;
      return '<label class="choice" for="' + inputId + '"><input type="radio" id="' + inputId + '" name="' + name + '" value="' + U.esc(v) + '"' + (i === 0 ? " checked" : "") + "><span>" + U.esc(v) + "</span></label>";
    }).join("");
  }

  root.innerHTML =
    '<div class="pd__gallery">' +
      '<button type="button" class="pd__main" id="pd-main" aria-label="Agrandir l\'image de ' + U.esc(p.name) + '">' +
        '<img id="pd-main-img" src="' + U.esc(images[0] || U.placeholder(p.name)) + '" alt="' + U.esc(p.name) + '" width="800" height="1000" data-fallback-name="' + U.esc(p.name) + '" decoding="async">' +
      "</button>" +
      (images.length > 1
        ? '<ul class="pd__thumbs" aria-label="Autres photos">' + images.map(function (src, i) {
            return '<li><button type="button" class="pd__thumb' + (i === 0 ? " is-active" : "") + '" data-index="' + i + '" aria-label="Voir la photo ' + (i + 1) + '">' +
              '<img src="' + U.esc(src || U.placeholder(p.name)) + '" alt="" width="120" height="150" loading="lazy" data-fallback-name="' + U.esc(p.name) + '"></button></li>';
          }).join("") + "</ul>"
        : "") +
    "</div>" +
    '<div class="pd__info">' +
      '<p class="eyebrow">' + U.esc(ArcadeStore.categoryLabel(p.category)) + " · Réf. " + U.esc(p.ref) + "</p>" +
      '<h1 class="pd__title">' + U.esc(p.name) + "</h1>" +
      '<div class="pd__price">' + U.price(p) + "</div>" +
      '<p class="stock ' + a.cls + '">' + a.text + "</p>" +
      '<p class="pd__desc">' + U.esc(p.description) + "</p>" +
      '<form id="pd-form" class="pd__form" novalidate>' +
        (hasSizes ? '<fieldset class="field"><legend>Taille</legend><div class="choices">' + choice("size", p.sizes) + "</div></fieldset>" : "") +
        (hasColors ? '<fieldset class="field"><legend>Couleur</legend><div class="choices">' + choice("color", p.colors) + "</div></fieldset>" : "") +
        '<div class="field"><span class="label" id="qty-label">Quantité</span>' +
          '<div class="qty" role="group" aria-labelledby="qty-label"><button type="button" id="qty-minus" aria-label="Diminuer la quantité">−</button>' +
          '<span id="qty-value" aria-live="polite">1</span><button type="button" id="qty-plus" aria-label="Augmenter la quantité">+</button></div></div>' +
        '<div class="pd__buttons">' +
          '<button type="submit" class="btn" id="pd-add" data-add-cart="' + U.esc(p.id) + '" data-detail' + (inStock ? "" : " disabled") + ">" + (inStock ? "Ajouter au panier" : "Produit épuisé") + "</button>" +
          '<button type="button" class="btn btn--ghost" data-fav="' + U.esc(p.id) + '" aria-pressed="false">Favoris <span data-fav-text class="sr-only">Ajouter aux favoris</span></button>' +
        "</div>" +
      "</form>" +
      '<div class="pd__notes">' +
        '<details open><summary>Livraison</summary><p>Livraison disponible au Sénégal. Modes et frais proposés au moment de la commande ; les délais sont à confirmer avec la boutique. <a href="contact.html#livraison">En savoir plus</a></p></details>' +
        '<details><summary>Retours</summary><p>Les conditions de retour et d\'échange sont définies par la boutique. <a href="contact.html#retours">Voir la page retours</a></p></details>' +
      "</div>" +
    "</div>";

  /* --- Galerie : miniatures et agrandissement --- */
  var mainImg = document.getElementById("pd-main-img");
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lastFocus = null;

  root.addEventListener("click", function (e) {
    var th = e.target.closest(".pd__thumb");
    if (th) {
      var src = images[parseInt(th.getAttribute("data-index"), 10)] || U.placeholder(p.name);
      mainImg.dataset.failed = "";
      mainImg.src = src;
      root.querySelectorAll(".pd__thumb").forEach(function (t) { t.classList.toggle("is-active", t === th); });
    }
    if (e.target.closest("#pd-main")) openLightbox();
  });

  function openLightbox() {
    lastFocus = document.activeElement;
    lightboxImg.src = mainImg.src;
    lightboxImg.alt = p.name;
    lightbox.hidden = false;
    document.body.classList.add("no-scroll");
    document.getElementById("lightbox-close").focus();
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  }
  document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !lightbox.hidden) closeLightbox(); });

  /* --- Quantité --- */
  var qty = 1;
  var qtyValue = document.getElementById("qty-value");
  document.getElementById("qty-minus").addEventListener("click", function () { qty = Math.max(1, qty - 1); qtyValue.textContent = qty; });
  document.getElementById("qty-plus").addEventListener("click", function () {
    if (qty >= p.stock) { U.toast("Stock limité : " + p.stock + " disponible(s)."); return; }
    qty += 1; qtyValue.textContent = qty;
  });

  /* --- Ajout au panier avec la taille / couleur choisies --- */
  var form = document.getElementById("pd-form");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!inStock) return;
    var size = form.querySelector('input[name="size"]:checked');
    var color = form.querySelector('input[name="color"]:checked');
    var btn = document.getElementById("pd-add");
    var res = Cart.add(p.id, { size: size ? size.value : "", color: color ? color.value : "", qty: qty });
    U.toast(res.message);
    if (res.ok) {
      btn.classList.add("is-done"); btn.textContent = "Ajouté ✓";
      setTimeout(function () { btn.classList.remove("is-done"); btn.textContent = "Ajouter au panier"; }, 1400);
    }
  });

  /* --- Produits similaires : même catégorie d'abord, puis complément --- */
  var rel = document.getElementById("related-grid");
  if (rel) {
    var others = ArcadeStore.all().filter(function (x) { return x.id !== p.id; });
    var same = others.filter(function (x) { return x.category === p.category; });
    var rest = others.filter(function (x) { return x.category !== p.category; });
    rel.innerHTML = same.concat(rest).slice(0, 4).map(U.productCard).join("");
    U.observe(rel);
  }
  U.refreshFavButtons();
});
