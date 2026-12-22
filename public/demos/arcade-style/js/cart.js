/* ==========================================================================
   ARCADE STYLE — cart.js
   Panier (localStorage), page panier.html, commande WhatsApp et emplacements
   pour les futurs paiements Wave / Orange Money.
   ========================================================================== */
window.Cart = (function () {
  var KEY = "arcade_cart";

  /* Lecture brute : liste de lignes { key, id, size, color, qty } */
  function readRaw() {
    try {
      var list = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }

  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("arcade:cart"));
  }

  function lineKey(id, size, color) { return [id, size || "", color || ""].join("|"); }

  /* Lignes enrichies avec les données produit actuelles (les produits supprimés sont ignorés). */
  function items() {
    return readRaw().map(function (line) {
      var p = ArcadeStore.byId(line.id);
      if (!p) return null;
      var unit = p.salePrice ? p.salePrice : p.price;
      return { key: line.key, product: p, size: line.size, color: line.color, qty: line.qty, unit: unit, total: unit * line.qty };
    }).filter(Boolean);
  }

  /* Ajoute un produit. Retourne { ok, message }. */
  function add(id, opts) {
    opts = opts || {};
    var p = ArcadeStore.byId(id);
    if (!p) return { ok: false, message: "Produit introuvable." };
    if (!(p.stock > 0)) return { ok: false, message: "Ce produit est épuisé." };

    var size = opts.size || (p.sizes && p.sizes.length ? p.sizes[0] : "");
    var color = opts.color || (p.colors && p.colors.length ? p.colors[0] : "");
    var qty = Math.max(1, parseInt(opts.qty, 10) || 1);
    var key = lineKey(id, size, color);

    var list = readRaw();
    var line = list.filter(function (l) { return l.key === key; })[0];
    var already = line ? line.qty : 0;
    if (already + qty > p.stock) {
      return { ok: false, message: "Stock limité : il reste " + p.stock + " exemplaire(s) de ce produit." };
    }
    if (line) { line.qty += qty; } else { list.push({ key: key, id: id, size: size, color: color, qty: qty }); }
    write(list);
    return { ok: true, message: p.name + " ajouté au panier.", size: size, color: color };
  }

  function remove(key) {
    write(readRaw().filter(function (l) { return l.key !== key; }));
  }

  function setQty(key, qty) {
    var list = readRaw();
    list.forEach(function (l) {
      if (l.key !== key) return;
      var p = ArcadeStore.byId(l.id);
      var max = p ? p.stock : 99;
      l.qty = Math.max(1, Math.min(max || 1, parseInt(qty, 10) || 1));
    });
    write(list);
  }

  function clear() { write([]); }

  function count() {
    return items().reduce(function (n, i) { return n + i.qty; }, 0);
  }

  function subtotal() {
    return items().reduce(function (n, i) { return n + i.total; }, 0);
  }

  return { items: items, add: add, remove: remove, setQty: setQty, clear: clear, count: count, subtotal: subtotal };
})();

/* ==========================================================================
   PAIEMENT — emplacement prévu pour brancher des prestataires
   --------------------------------------------------------------------------
   Aucun paiement réel n'est effectué par ce site. WhatsApp envoie seulement un
   message de commande pré-rempli ; la boutique confirme ensuite la commande.

   Pour intégrer Wave ou Orange Money plus tard :
   1. Mettre payment.wave.enabled (ou orangeMoney) à true dans js/products.js.
   2. Compléter la méthode start() ci-dessous : appeler votre backend qui crée
      la session de paiement chez le prestataire, puis rediriger le client.
   3. Ne JAMAIS mettre de clé secrète dans ce code : elle doit rester côté serveur.
   ========================================================================== */
window.PaymentProviders = {
  whatsapp: {
    available: function () { return ARCADE_CONFIG.payment.whatsapp.enabled; },
    start: function (order) {
      var url = "https://wa.me/" + ARCADE_CONFIG.whatsappNumber + "?text=" + encodeURIComponent(order.message);
      var win = window.open(url, "_blank", "noopener");
      if (!win) { window.location.href = url; } // pop-up bloquée : on ouvre dans l'onglet courant
      return { ok: true, message: "Votre message de commande est prêt dans WhatsApp. Envoyez-le : la commande n'est confirmée qu'après validation par la boutique. Aucun paiement n'a été effectué sur ce site." };
    }
  },
  wave: {
    available: function () { return !!ARCADE_CONFIG.payment.wave.enabled; },
    start: function () {
      // TODO (version avec backend) : créer le paiement Wave côté serveur puis rediriger.
      return { ok: false, message: "Le paiement Wave n'est pas encore connecté." };
    }
  },
  orangeMoney: {
    available: function () { return !!ARCADE_CONFIG.payment.orangeMoney.enabled; },
    start: function () {
      // TODO (version avec backend) : créer le paiement Orange Money côté serveur puis rediriger.
      return { ok: false, message: "Le paiement Orange Money n'est pas encore connecté." };
    }
  }
};

/* ==========================================================================
   PAGE panier.html
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var root = document.getElementById("cart-root");
  if (!root) return;

  var U = ArcadeUI;
  var cfg = ARCADE_CONFIG;
  var linesBox = document.getElementById("cart-lines");
  var emptyBox = document.getElementById("cart-empty");
  var contentBox = document.getElementById("cart-content");
  var form = document.getElementById("order-form");
  var deliverySel = document.getElementById("delivery");
  var paymentBox = document.getElementById("payment-methods");
  var feedback = document.getElementById("order-feedback");
  var configWarning = document.getElementById("config-warning");

  /* --- Options de livraison issues de la configuration --- */
  deliverySel.innerHTML = '<option value="">Choisir un mode de livraison</option>' +
    cfg.deliveryOptions.map(function (d) {
      var fee = d.fee === null ? "frais à confirmer" : (d.fee === 0 ? "gratuit" : U.fmt(d.fee));
      return '<option value="' + U.esc(d.id) + '">' + U.esc(d.label) + " — " + fee + "</option>";
    }).join("");

  /* --- Méthodes de paiement disponibles --- */
  var providers = [
    { id: "whatsapp", label: cfg.payment.whatsapp.label },
    { id: "wave", label: cfg.payment.wave.label },
    { id: "orangeMoney", label: cfg.payment.orangeMoney.label }
  ].filter(function (m) { return PaymentProviders[m.id].available(); });

  paymentBox.innerHTML = providers.map(function (m, i) {
    return '<label class="radio"><input type="radio" name="payment" value="' + m.id + '"' + (i === 0 ? " checked" : "") + "> <span>" + U.esc(m.label) + "</span></label>";
  }).join("") + '<p class="muted small">Paiement Wave et Orange Money : bientôt disponible (non connecté pour le moment).</p>';

  if (configWarning) configWarning.hidden = cfg.whatsappNumber !== "221000000000";

  function selectedDelivery() {
    var id = deliverySel.value;
    return cfg.deliveryOptions.filter(function (d) { return d.id === id; })[0] || null;
  }

  /* --- Affichage des lignes du panier --- */
  function render() {
    var list = Cart.items();
    emptyBox.hidden = list.length > 0;
    contentBox.hidden = list.length === 0;
    if (!list.length) return;

    linesBox.innerHTML = list.map(function (it) {
      var p = it.product;
      var opts = [it.size ? "Taille " + it.size : "", it.color ? it.color : ""].filter(Boolean).join(" · ");
      return '<li class="cart-line">' +
        '<a class="cart-line__img" href="produit.html?id=' + encodeURIComponent(p.id) + '">' + U.imgTag(p, 0, 120, 150) + "</a>" +
        '<div class="cart-line__info">' +
          '<h3><a href="produit.html?id=' + encodeURIComponent(p.id) + '">' + U.esc(p.name) + "</a></h3>" +
          '<p class="muted small">' + U.esc(p.ref) + (opts ? " · " + U.esc(opts) : "") + "</p>" +
          '<p class="cart-line__unit">' + U.fmt(it.unit) + "</p>" +
        "</div>" +
        '<div class="qty" role="group" aria-label="Quantité de ' + U.esc(p.name) + '">' +
          '<button type="button" data-qty="-1" data-key="' + U.esc(it.key) + '" aria-label="Diminuer la quantité">−</button>' +
          '<span aria-live="polite">' + it.qty + "</span>" +
          '<button type="button" data-qty="1" data-key="' + U.esc(it.key) + '" aria-label="Augmenter la quantité">+</button>' +
        "</div>" +
        '<p class="cart-line__total">' + U.fmt(it.total) + "</p>" +
        '<button type="button" class="link-btn" data-remove="' + U.esc(it.key) + '" aria-label="Retirer ' + U.esc(p.name) + ' du panier">Retirer</button>' +
      "</li>";
    }).join("");

    updateTotals();
  }

  function updateTotals() {
    var sub = Cart.subtotal();
    var d = selectedDelivery();
    var feeText, total;
    if (!d) { feeText = "Choisissez un mode de livraison"; total = sub; }
    else if (d.fee === null) { feeText = "À confirmer avec la boutique"; total = sub; }
    else { feeText = d.fee === 0 ? "Gratuit" : U.fmt(d.fee); total = sub + d.fee; }

    document.getElementById("sum-sub").textContent = U.fmt(sub);
    document.getElementById("sum-delivery").textContent = feeText;
    document.getElementById("sum-total").textContent = U.fmt(total) + (d && d.fee === null ? " + livraison" : "");
  }

  /* --- Clics sur +, −, Retirer --- */
  linesBox.addEventListener("click", function (e) {
    var q = e.target.closest("[data-qty]");
    var r = e.target.closest("[data-remove]");
    if (q) {
      var key = q.getAttribute("data-key");
      var line = Cart.items().filter(function (i) { return i.key === key; })[0];
      if (line) {
        var next = line.qty + parseInt(q.getAttribute("data-qty"), 10);
        if (next > line.product.stock) { U.toast("Stock limité : " + line.product.stock + " disponible(s)."); return; }
        Cart.setQty(key, next);
      }
    }
    if (r) Cart.remove(r.getAttribute("data-remove"));
  });

  document.getElementById("clear-cart").addEventListener("click", function () {
    if (window.confirm("Vider tout le panier ?")) Cart.clear();
  });

  deliverySel.addEventListener("change", function () { updateTotals(); toggleAddress(); });

  /* L'adresse n'est pas obligatoire pour un retrait en boutique. */
  function toggleAddress() {
    var d = selectedDelivery();
    var pickup = d && d.id === "retrait";
    document.getElementById("address-label").textContent = pickup ? "Adresse (facultatif pour un retrait)" : "Adresse de livraison *";
  }

  /* --- Validation du formulaire --- */
  function setError(id, msg) {
    var field = document.getElementById(id);
    var err = document.getElementById(id + "-error");
    if (err) err.textContent = msg || "";
    if (field) field.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }

  function validate() {
    var name = form.elements.name.value.trim();
    var phone = form.elements.phone.value.replace(/[\s.\-()]/g, "");
    var address = form.elements.address.value.trim();
    var d = selectedDelivery();
    var ok = true;
    var first = null;

    function check(id, msg) { var good = setError(id, msg); if (!good && !first) first = id; ok = ok && good; }

    check("name", name.length < 2 ? "Indiquez votre nom complet." : "");
    check("phone", /^\+?\d{8,15}$/.test(phone) ? "" : "Indiquez un numéro de téléphone valide (8 à 15 chiffres).");
    check("delivery", d ? "" : "Choisissez un mode de livraison.");
    check("address", (d && d.id === "retrait") || address.length >= 5 ? "" : "Indiquez votre adresse de livraison.");
    if (!providers.length) { ok = false; }
    if (first) document.getElementById(first).focus();
    return ok;
  }

  /* --- Construction du message de commande --- */
  function buildMessage() {
    var d = selectedDelivery();
    var sub = Cart.subtotal();
    var fee = d && d.fee ? d.fee : 0;
    var lines = ["Bonjour " + cfg.brand + ", je souhaite passer commande :", ""];

    Cart.items().forEach(function (it) {
      var opts = [it.size ? "Taille " + it.size : "", it.color].filter(Boolean).join(", ");
      lines.push("• " + it.product.name + " (" + it.product.ref + ")" + (opts ? " — " + opts : "") + " × " + it.qty + " = " + U.fmt(it.total));
    });

    lines.push("", "Sous-total : " + U.fmt(sub));
    lines.push("Livraison (" + d.label + ") : " + (d.fee === null ? "à confirmer" : (d.fee === 0 ? "gratuite" : U.fmt(d.fee))));
    lines.push("Total : " + U.fmt(sub + fee) + (d.fee === null ? " + frais de livraison à confirmer" : ""));
    lines.push("", "Nom : " + form.elements.name.value.trim());
    lines.push("Téléphone : " + form.elements.phone.value.trim());
    if (form.elements.address.value.trim()) lines.push("Adresse : " + form.elements.address.value.trim());
    if (form.elements.notes.value.trim()) lines.push("Remarques : " + form.elements.notes.value.trim());
    return lines.join("\n");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    feedback.hidden = true;
    if (!Cart.count()) return;
    if (!validate()) return;

    var chosen = form.querySelector('input[name="payment"]:checked');
    var provider = PaymentProviders[chosen ? chosen.value : "whatsapp"];
    var btn = form.querySelector('[type="submit"]');
    btn.classList.add("is-loading");
    btn.disabled = true;

    var result = provider.start({ message: buildMessage() });
    feedback.textContent = result.message;
    feedback.className = "notice " + (result.ok ? "notice--ok" : "notice--error");
    feedback.hidden = false;

    setTimeout(function () { btn.classList.remove("is-loading"); btn.disabled = false; }, 900);
  });

  document.addEventListener("arcade:cart", render);
  toggleAddress();
  render();
});
