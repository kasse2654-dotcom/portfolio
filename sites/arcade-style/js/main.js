/* ==========================================================================
   ARCADE STYLE — main.js
   Éléments communs : header/footer injectés, menu mobile, recherche,
   cartes produit, boutons panier/favoris, animations au défilement, newsletter.
   Ordre de chargement des scripts : products.js, cart.js, favorites.js, main.js, puis le script de la page.
   ========================================================================== */
window.ArcadeUI = (function () {
  var cfg = window.ARCADE_CONFIG;

  /* ---------- Utilitaires ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* 18000 -> "18 000 FCFA" */
  function fmt(n) {
    return Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " " + cfg.currency;
  }

  /* Visuel de secours (SVG intégré) quand une photo est absente ou ne charge pas. */
  function placeholder(name) {
    var label = String(name || "ARCADE STYLE").slice(0, 28).replace(/[<>&"']/g, "");
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">' +
      '<rect width="800" height="1000" fill="#1b1c1e"/><rect x="40" y="40" width="720" height="920" fill="none" stroke="#c6ff3d" stroke-opacity=".35" stroke-width="2"/>' +
      '<text x="400" y="480" text-anchor="middle" font-family="Impact,Arial Narrow,sans-serif" font-size="64" fill="#f1efe9">ARCADE</text>' +
      '<text x="400" y="545" text-anchor="middle" font-family="Impact,Arial Narrow,sans-serif" font-size="64" fill="#c6ff3d">STYLE</text>' +
      '<text x="400" y="620" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" fill="#8d8f94">' + label + "</text></svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* Balise <img> avec repli automatique (voir gestionnaire d'erreur plus bas). */
  function imgTag(p, index, w, h, eager) {
    var src = (p.images && p.images[index || 0]) || "";
    return '<img src="' + esc(src || placeholder(p.name)) + '" alt="' + esc(p.name) + '" width="' + (w || 600) + '" height="' + (h || 750) + '"' +
      ' data-fallback-name="' + esc(p.name) + '"' + (eager ? "" : ' loading="lazy"') + ' decoding="async">';
  }

  function price(p) {
    if (p.salePrice) {
      return '<span class="price"><span class="price__now">' + fmt(p.salePrice) + '</span> <s class="price__old">' + fmt(p.price) + "</s></span>";
    }
    return '<span class="price"><span class="price__now">' + fmt(p.price) + "</span></span>";
  }

  function availability(p) {
    if (!(p.stock > 0)) return { cls: "stock--out", text: "Épuisé" };
    if (p.stock <= 5) return { cls: "stock--low", text: "Stock limité (" + p.stock + ")" };
    return { cls: "stock--ok", text: "En stock" };
  }

  /* ---------- Cartes produit ---------- */
  function productCard(p) {
    var a = availability(p);
    var badge = !(p.stock > 0) ? "Épuisé" : (p.salePrice ? "Promo" : (p.isNew ? "Nouveau" : ""));
    var href = "produit.html?id=" + encodeURIComponent(p.id);
    return '<article class="card reveal">' +
      '<a class="card__media" href="' + href + '">' + imgTag(p, 0, 600, 750) + (badge ? '<span class="badge">' + badge + "</span>" : "") + "</a>" +
      '<button type="button" class="fav-btn" data-fav="' + esc(p.id) + '" aria-pressed="false" aria-label="Ajouter ' + esc(p.name) + ' aux favoris">' + ICONS.heart + "</button>" +
      '<div class="card__body">' +
        '<p class="card__cat">' + esc(ArcadeStore.categoryLabel(p.category)) + "</p>" +
        '<h3 class="card__title"><a href="' + href + '">' + esc(p.name) + "</a></h3>" +
        price(p) +
        '<p class="stock ' + a.cls + '">' + a.text + "</p>" +
        (p.stock > 0
          ? '<button type="button" class="btn btn--small btn--block" data-add-cart="' + esc(p.id) + '">Ajouter au panier</button>'
          : '<button type="button" class="btn btn--small btn--block" disabled>Indisponible</button>') +
      "</div></article>";
  }

  /* ---------- Toast (message temporaire) ---------- */
  var toastTimer;
  function toast(msg) {
    var el = document.getElementById("toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast"; el.className = "toast"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("is-visible"); }, 2600);
  }

  /* ---------- Apparition au défilement ---------- */
  var observer = null;
  function observe(root) {
    var nodes = (root || document).querySelectorAll(".reveal:not(.is-visible)");
    if (!("IntersectionObserver" in window)) { nodes.forEach(function (n) { n.classList.add("is-visible"); }); return; }
    if (!observer) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("is-visible"); observer.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    }
    nodes.forEach(function (n) { observer.observe(n); });
  }

  /* ---------- Icônes SVG ---------- */
  var ICONS = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15 3.5 8.9A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.5 2.3C20.5 15 12 20.5 12 20.5Z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  };

  /* ---------- Header / topbar / footer injectés ---------- */
  var NAV = [
    { href: "index.html", label: "Accueil", page: "home" },
    { href: "boutique.html", label: "Boutique", page: "shop" },
    { href: "nouveautes.html", label: "Nouveautés", page: "new" },
    { href: "promotions.html", label: "Promotions", page: "sale" },
    { href: "contact.html", label: "Contact", page: "contact" }
  ];

  function renderChrome() {
    var current = document.body.getAttribute("data-page") || "";

    var top = document.getElementById("site-topbar");
    if (top) top.innerHTML = '<p>Livraison disponible au Sénégal — <a href="nouveautes.html">Découvrez la nouvelle collection</a></p>';

    var header = document.getElementById("site-header");
    if (header) {
      header.innerHTML =
        '<div class="header__inner">' +
          '<button type="button" class="icon-btn menu-toggle" id="menu-toggle" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="main-nav"><span class="burger" aria-hidden="true"></span></button>' +
          '<a class="logo" href="index.html" aria-label="ARCADE STYLE — accueil">ARCADE<span>STYLE</span></a>' +
          '<nav class="nav" id="main-nav" aria-label="Navigation principale"><ul>' +
            NAV.map(function (n) {
              return '<li><a href="' + n.href + '"' + (n.page === current ? ' class="is-active" aria-current="page"' : "") + ">" + n.label + "</a></li>";
            }).join("") +
            '<li class="nav__admin"><a href="admin.html">Admin (démo)</a></li>' +
          "</ul></nav>" +
          '<div class="header__actions">' +
            '<button type="button" class="icon-btn" id="search-toggle" aria-label="Rechercher un produit" aria-expanded="false" aria-controls="search-panel">' + ICONS.search + "</button>" +
            '<a class="icon-btn hide-sm" href="contact.html" aria-label="Assistance client et contact" title="Espace client bientôt disponible — contactez-nous">' + ICONS.user + "</a>" +
            '<a class="icon-btn" href="favoris.html" aria-label="Mes favoris">' + ICONS.heart + '<span class="count" data-fav-count>0</span></a>' +
            '<a class="icon-btn" href="panier.html" aria-label="Mon panier">' + ICONS.bag + '<span class="count" data-cart-count>0</span></a>' +
          "</div>" +
        "</div>" +
        '<div class="search-panel" id="search-panel" hidden>' +
          '<form class="search-panel__form" action="boutique.html" method="get" role="search">' +
            '<label class="sr-only" for="global-search">Rechercher un produit</label>' +
            '<input type="search" id="global-search" name="q" placeholder="Rechercher un produit…" autocomplete="off">' +
            '<button type="submit" class="btn btn--small">Rechercher</button>' +
          "</form>" +
        "</div>";
    }

    var footer = document.getElementById("site-footer");
    if (footer) {
      var c = cfg.contact;
      footer.innerHTML =
        '<div class="footer__grid">' +
          '<div><a class="logo" href="index.html">ARCADE<span>STYLE</span></a>' +
            '<p class="muted">Streetwear premium, pensé pour la rue. Vêtements, sneakers, sacs et accessoires.</p></div>' +
          '<div><h2 class="footer__title">Boutique</h2><ul>' +
            '<li><a href="boutique.html">Toute la collection</a></li><li><a href="nouveautes.html">Nouveautés</a></li>' +
            '<li><a href="promotions.html">Promotions</a></li><li><a href="favoris.html">Mes favoris</a></li><li><a href="panier.html">Mon panier</a></li></ul></div>' +
          '<div><h2 class="footer__title">Aide</h2><ul>' +
            '<li><a href="contact.html#faq">FAQ</a></li><li><a href="contact.html#livraison">Livraison</a></li>' +
            '<li><a href="contact.html#retours">Retours</a></li><li><a href="contact.html#confidentialite">Confidentialité</a></li>' +
            '<li><a href="contact.html">Nous contacter</a></li></ul></div>' +
          '<div><h2 class="footer__title">Contact</h2><ul class="muted">' +
            '<li><a href="mailto:' + esc(c.email) + '">' + esc(c.email) + "</a></li><li>" + esc(c.phone) + "</li><li>" + esc(c.address) + "</li><li>" + esc(c.hours) + "</li></ul>" +
            '<ul class="social"><li><a href="' + esc(cfg.social.instagram) + '" target="_blank" rel="noopener">Instagram</a></li>' +
            '<li><a href="' + esc(cfg.social.tiktok) + '" target="_blank" rel="noopener">TikTok</a></li>' +
            '<li><a href="' + esc(cfg.social.facebook) + '" target="_blank" rel="noopener">Facebook</a></li></ul></div>' +
        "</div>" +
        '<p class="footer__legal">© <span id="year"></span> ARCADE STYLE. Marque fictive — aucun paiement en ligne n\'est actif. Photos : Pexels · Modèle 3D : Shopify (CC BY 4.0).</p>';
      var y = document.getElementById("year");
      if (y) y.textContent = new Date().getFullYear();
    }
  }

  /* ---------- Compteurs et état des favoris ---------- */
  function updateCounts() {
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      var n = Cart.count(); el.textContent = n; el.classList.toggle("is-empty", n === 0);
    });
    document.querySelectorAll("[data-fav-count]").forEach(function (el) {
      var n = Favorites.count(); el.textContent = n; el.classList.toggle("is-empty", n === 0);
    });
  }

  function refreshFavButtons() {
    document.querySelectorAll("[data-fav]").forEach(function (btn) {
      var on = Favorites.has(btn.getAttribute("data-fav"));
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      var textSpan = btn.querySelector("[data-fav-text]");
      if (textSpan) textSpan.textContent = on ? "Retirer des favoris" : "Ajouter aux favoris";
    });
  }

  /* ---------- Menu mobile + recherche ---------- */
  function initMenus() {
    var menuBtn = document.getElementById("menu-toggle");
    var nav = document.getElementById("main-nav");
    var searchBtn = document.getElementById("search-toggle");
    var panel = document.getElementById("search-panel");
    if (!menuBtn || !nav) return;

    function setMenu(open) {
      nav.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
      menuBtn.classList.toggle("is-open", open);
      document.body.classList.toggle("no-scroll", open);
    }
    function setSearch(open) {
      panel.hidden = !open;
      searchBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) document.getElementById("global-search").focus();
    }

    menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    searchBtn.addEventListener("click", function () { setSearch(panel.hidden); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { setMenu(false); setSearch(false); }
    });
    // Si l'on repasse en grand écran, on referme le menu mobile.
    window.addEventListener("resize", function () { if (window.innerWidth > 860) setMenu(false); });
  }

  /* ---------- Actions globales (panier / favoris) ---------- */
  function initActions() {
    document.addEventListener("click", function (e) {
      var add = e.target.closest("[data-add-cart]");
      if (add && !add.hasAttribute("data-detail")) {
        var res = Cart.add(add.getAttribute("data-add-cart"));
        toast(res.ok ? res.message + (res.size || res.color ? " (" + [res.size, res.color].filter(Boolean).join(" · ") + ")" : "") : res.message);
        if (res.ok) {
          var old = add.textContent;
          add.classList.add("is-done"); add.textContent = "Ajouté ✓";
          setTimeout(function () { add.classList.remove("is-done"); add.textContent = old; }, 1300);
        }
      }
      var fav = e.target.closest("[data-fav]");
      if (fav) {
        var on = Favorites.toggle(fav.getAttribute("data-fav"));
        toast(on ? "Ajouté aux favoris." : "Retiré des favoris.");
      }
    });
    document.addEventListener("arcade:cart", updateCounts);
    document.addEventListener("arcade:favs", function () { updateCounts(); refreshFavButtons(); });
    // Synchronisation entre onglets ouverts.
    window.addEventListener("storage", function () { updateCounts(); refreshFavButtons(); });
  }

  /* ---------- Newsletter (côté interface uniquement) ---------- */
  function initNewsletter() {
    document.querySelectorAll("[data-newsletter]").forEach(function (form) {
      var input = form.querySelector('input[type="email"]');
      // Le message d'état peut être dans le formulaire ou juste à côté.
      var msg = form.querySelector(".form-msg") || form.parentNode.querySelector(".form-msg");
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
        msg.className = "form-msg " + (ok ? "is-ok" : "is-error");
        msg.textContent = ok
          ? "Merci ! Votre adresse n'a pas encore été enregistrée : le service d'e-mailing est à brancher."
          : "Saisissez une adresse e-mail valide.";
        input.setAttribute("aria-invalid", ok ? "false" : "true");
        if (ok) form.reset();
      });
    });
  }

  /* ---------- Page contact : coordonnées configurables + formulaire ---------- */
  function initContact() {
    var c = cfg.contact;
    var map = { "[data-contact-email]": c.email, "[data-contact-phone]": c.phone, "[data-contact-address]": c.address, "[data-contact-hours]": c.hours };
    Object.keys(map).forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) { el.textContent = map[sel]; });
    });
    var wa = document.getElementById("contact-whatsapp");
    if (wa) wa.href = "https://wa.me/" + cfg.whatsappNumber + "?text=" + encodeURIComponent("Bonjour ARCADE STYLE, j'ai une question.");

    var form = document.querySelector("[data-contact]");
    if (!form) return;
    var feedback = document.getElementById("contact-feedback");

    function err(id, msg) {
      document.getElementById(id + "-error").textContent = msg;
      document.getElementById(id).setAttribute("aria-invalid", msg ? "true" : "false");
      return !msg;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var message = form.elements.message.value.trim();
      var ok1 = err("c-name", name.length < 2 ? "Indiquez votre nom." : "");
      var ok2 = err("c-email", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? "" : "Indiquez une adresse e-mail valide.");
      var ok3 = err("c-message", message.length < 10 ? "Votre message est trop court (10 caractères minimum)." : "");
      if (!(ok1 && ok2 && ok3)) {
        var firstBad = form.querySelector('[aria-invalid="true"]'); if (firstBad) firstBad.focus();
        return;
      }
      var body = message + "\n\n— " + name + " (" + email + ")";
      window.location.href = "mailto:" + c.email + "?subject=" + encodeURIComponent("Message depuis ARCADE STYLE") + "&body=" + encodeURIComponent(body);
      feedback.textContent = "Votre application e-mail s'ouvre avec le message pré-rempli. Si rien ne se passe, écrivez-nous directement à " + c.email + " ou sur WhatsApp.";
      feedback.className = "notice notice--ok";
      feedback.hidden = false;
    });
  }

  /* ---------- Repli des images cassées ---------- */
  // L'événement « error » ne remonte pas : on l'écoute en phase de capture.
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (img && img.tagName === "IMG" && img.hasAttribute("data-fallback-name") && !img.dataset.failed) {
      img.dataset.failed = "1";
      img.src = placeholder(img.getAttribute("data-fallback-name"));
    }
  }, true);

  document.addEventListener("DOMContentLoaded", function () {
    renderChrome();
    initMenus();
    initActions();
    initNewsletter();
    initContact();
    updateCounts();
    refreshFavButtons();
    observe(document);
  });

  return { esc: esc, fmt: fmt, placeholder: placeholder, imgTag: imgTag, price: price, availability: availability,
           productCard: productCard, toast: toast, observe: observe, refreshFavButtons: refreshFavButtons, updateCounts: updateCounts };
})();
