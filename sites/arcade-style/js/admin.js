/* ==========================================================================
   ARCADE STYLE — admin.js
   Interface de DÉMONSTRATION pour gérer le catalogue (ajout, modification,
   suppression, stock, photos). Les données restent dans CE navigateur
   (localStorage). Ce n'est PAS un espace administrateur sécurisé.
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var form = document.getElementById("product-form");
  if (!form) return;

  var U = ArcadeUI;
  var listBox = document.getElementById("admin-list");
  var previewBox = document.getElementById("image-preview");
  var fileInput = document.getElementById("images-file");
  var formTitle = document.getElementById("form-title");
  var cancelBtn = document.getElementById("cancel-edit");
  var feedback = document.getElementById("admin-feedback");

  var MAX_SIDE = 900;      // les photos sont réduites pour économiser la place du navigateur (~5 Mo max)
  var current = [];        // images du produit en cours d'édition (chemins ou données locales)
  var editingId = null;

  /* ---------- Catégories dans le formulaire ---------- */
  form.elements.category.innerHTML = ArcadeStore.categories.map(function (c) {
    return '<option value="' + c.id + '">' + c.label + "</option>";
  }).join("");

  function say(msg, ok) {
    feedback.textContent = msg;
    feedback.className = "notice " + (ok ? "notice--ok" : "notice--error");
    feedback.hidden = false;
  }

  function splitList(str) {
    return String(str || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
  }

  /* ---------- Réduction d'une photo choisie sur l'appareil ---------- */
  function resizeFile(file) {
    return new Promise(function (resolve, reject) {
      if (!/^image\//.test(file.type)) { reject(new Error(file.name + " n'est pas une image.")); return; }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("Lecture impossible : " + file.name)); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error("Image illisible : " + file.name)); };
        img.onload = function () {
          var ratio = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
          var canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * ratio);
          canvas.height = Math.round(img.height * ratio);
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.75));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ---------- Prévisualisation immédiate des images ---------- */
  function drawPreview() {
    previewBox.innerHTML = current.map(function (src, i) {
      var shown = src.indexOf("data:") === 0 ? src : src;
      return '<li class="preview__item"><img src="' + U.esc(shown) + '" alt="Aperçu photo ' + (i + 1) + '" width="120" height="150" data-fallback-name="Aperçu">' +
        '<button type="button" class="link-btn" data-remove-img="' + i + '" aria-label="Retirer la photo ' + (i + 1) + '">Retirer</button></li>';
    }).join("");
  }

  fileInput.addEventListener("change", function () {
    var files = Array.prototype.slice.call(fileInput.files);
    if (!files.length) return;
    Promise.all(files.map(resizeFile)).then(function (urls) {
      current = current.concat(urls);
      drawPreview();
      fileInput.value = "";
    }).catch(function (err) { say(err.message, false); });
  });

  previewBox.addEventListener("click", function (e) {
    var b = e.target.closest("[data-remove-img]");
    if (!b) return;
    current.splice(parseInt(b.getAttribute("data-remove-img"), 10), 1);
    drawPreview();
  });

  /* Ajout d'images par chemin / URL (méthode recommandée pour la mise en ligne) */
  document.getElementById("add-path").addEventListener("click", function () {
    var input = document.getElementById("image-path");
    var v = input.value.trim();
    if (!v) return;
    current.push(v);
    input.value = "";
    drawPreview();
  });

  /* ---------- Liste des produits ---------- */
  function renderList() {
    var products = ArcadeStore.all();
    document.getElementById("admin-count").textContent = products.length + " produit(s)";
    listBox.innerHTML = products.map(function (p) {
      var a = U.availability(p);
      return "<tr>" +
        '<td data-label="Photo"><span class="thumb">' + U.imgTag(p, 0, 60, 75) + "</span></td>" +
        '<td data-label="Produit"><strong>' + U.esc(p.name) + '</strong><br><span class="muted small">' + U.esc(p.ref) + "</span></td>" +
        '<td data-label="Catégorie">' + U.esc(ArcadeStore.categoryLabel(p.category)) + "</td>" +
        '<td data-label="Prix">' + U.fmt(p.price) + (p.salePrice ? '<br><span class="muted small">Promo : ' + U.fmt(p.salePrice) + "</span>" : "") + "</td>" +
        '<td data-label="Stock"><span class="stock ' + a.cls + '">' + p.stock + " · " + a.text + "</span></td>" +
        '<td data-label="Actions" class="actions"><button type="button" class="btn btn--small btn--ghost" data-edit="' + U.esc(p.id) + '">Modifier</button> ' +
        '<button type="button" class="btn btn--small btn--danger" data-delete="' + U.esc(p.id) + '">Supprimer</button></td></tr>';
    }).join("");
  }

  listBox.addEventListener("click", function (e) {
    var ed = e.target.closest("[data-edit]");
    var del = e.target.closest("[data-delete]");
    if (ed) startEdit(ed.getAttribute("data-edit"));
    if (del) {
      var p = ArcadeStore.byId(del.getAttribute("data-delete"));
      if (p && window.confirm("Supprimer « " + p.name + " » ?")) {
        var list = ArcadeStore.all().filter(function (x) { return x.id !== p.id; });
        if (ArcadeStore.save(list)) { say("Produit supprimé.", true); renderList(); }
        else say("Impossible d'enregistrer (stockage du navigateur indisponible).", false);
        if (editingId === p.id) resetForm();
      }
    }
  });

  /* ---------- Formulaire : édition / création ---------- */
  function startEdit(id) {
    var p = ArcadeStore.byId(id);
    if (!p) return;
    editingId = id;
    form.elements.name.value = p.name;
    form.elements.ref.value = p.ref;
    form.elements.category.value = p.category;
    form.elements.price.value = p.price;
    form.elements.salePrice.value = p.salePrice || "";
    form.elements.description.value = p.description;
    form.elements.sizes.value = (p.sizes || []).join(", ");
    form.elements.colors.value = (p.colors || []).join(", ");
    form.elements.stock.value = p.stock;
    form.elements.isNew.checked = !!p.isNew;
    form.elements.featured.checked = !!p.featured;
    form.elements.available.checked = p.stock > 0;
    current = (p.images || []).slice();
    drawPreview();
    formTitle.textContent = "Modifier le produit";
    cancelBtn.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    form.elements.name.focus();
  }

  function resetForm() {
    form.reset();
    editingId = null;
    current = [];
    drawPreview();
    formTitle.textContent = "Ajouter un produit";
    cancelBtn.hidden = true;
    clearErrors();
  }
  cancelBtn.addEventListener("click", resetForm);

  function clearErrors() {
    form.querySelectorAll(".field-error").forEach(function (el) { el.textContent = ""; });
    form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.setAttribute("aria-invalid", "false"); });
  }
  function fieldError(name, msg) {
    var el = document.getElementById("err-" + name);
    if (el) el.textContent = msg;
    form.elements[name].setAttribute("aria-invalid", "true");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearErrors();
    feedback.hidden = true;

    var name = form.elements.name.value.trim();
    var price = parseInt(form.elements.price.value, 10);
    var sale = form.elements.salePrice.value === "" ? null : parseInt(form.elements.salePrice.value, 10);
    var stock = parseInt(form.elements.stock.value, 10);
    var desc = form.elements.description.value.trim();
    var bad = false;

    if (name.length < 2) { fieldError("name", "Indiquez un nom."); bad = true; }
    if (isNaN(price) || price < 0) { fieldError("price", "Indiquez un prix valide en FCFA."); bad = true; }
    if (sale !== null && (isNaN(sale) || sale < 0 || sale >= price)) { fieldError("salePrice", "Le prix promo doit être inférieur au prix normal."); bad = true; }
    if (isNaN(stock) || stock < 0) { fieldError("stock", "Indiquez un stock (0 ou plus)."); bad = true; }
    if (desc.length < 5) { fieldError("description", "Ajoutez une description."); bad = true; }
    if (bad) { var first = form.querySelector('[aria-invalid="true"]'); if (first) first.focus(); return; }

    // « Disponible » décoché => stock forcé à 0 (produit affiché comme épuisé)
    if (!form.elements.available.checked) stock = 0;

    var list = ArcadeStore.all();
    var product;
    if (editingId) {
      product = list.filter(function (x) { return x.id === editingId; })[0];
    } else {
      product = { id: "p" + Date.now().toString(36), createdAt: new Date().toISOString().slice(0, 10) };
      list.push(product);
    }
    product.name = name;
    product.ref = form.elements.ref.value.trim() || "AS-" + Date.now().toString(36).toUpperCase().slice(-5);
    product.category = form.elements.category.value;
    product.price = price;
    product.salePrice = sale;
    product.description = desc;
    product.sizes = splitList(form.elements.sizes.value);
    product.colors = splitList(form.elements.colors.value);
    product.images = current.slice();
    product.stock = stock;
    product.isNew = form.elements.isNew.checked;
    product.featured = form.elements.featured.checked;

    if (ArcadeStore.save(list)) {
      say(editingId ? "Produit modifié dans ce navigateur." : "Produit ajouté dans ce navigateur.", true);
      resetForm();
      renderList();
    } else {
      say("Enregistrement impossible : le stockage du navigateur est plein ou bloqué. Retirez des photos ou utilisez des chemins d'images.", false);
    }
  });

  /* ---------- Export / import / réinitialisation ---------- */
  document.getElementById("export-json").addEventListener("click", function () {
    var blob = new Blob([JSON.stringify(ArcadeStore.all(), null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "arcade-style-catalogue.json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });

  document.getElementById("import-json").addEventListener("change", function (e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(reader.result);
        if (!Array.isArray(data) || !data.every(function (p) { return p && p.id && p.name && typeof p.price === "number"; })) throw new Error("format");
        if (ArcadeStore.save(data)) { say("Catalogue importé (" + data.length + " produits).", true); renderList(); }
        else say("Import impossible : stockage plein ou bloqué.", false);
      } catch (err) { say("Fichier invalide : un catalogue JSON exporté depuis cette page est attendu.", false); }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  document.getElementById("reset-catalogue").addEventListener("click", function () {
    if (window.confirm("Revenir au catalogue de démonstration d'origine ? Vos modifications locales seront perdues.")) {
      ArcadeStore.reset(); resetForm(); renderList(); say("Catalogue de démonstration restauré.", true);
    }
  });

  renderList();
  drawPreview();
});
