const panier = [];

// ===== MESSAGE =====
function afficherMessage(text) {
  const m = document.getElementById("message-panier");
  if (!m) return;

  m.textContent = text;
  m.style.display = "block";

  setTimeout(() => {
    m.style.display = "none";
  }, 2000);
}

// ===== PANIER =====
function ajouterProduit(nom, prix) {
  const p = panier.find(x => x.nom === nom);

  if (p) p.quantite++;
  else panier.push({ nom, prix, quantite: 1 });

  afficherPanier();
  afficherMessage(nom + " ajouté");
}

function afficherPanier() {
  const list = document.getElementById("panier-list");
  const totalBox = document.getElementById("panier-total");
  const countBox = document.getElementById("panier-count");

  if (!list) return;

  list.innerHTML = "";
  let total = 0;
  let count = 0;

  panier.forEach((p, i) => {
    total += p.prix * p.quantite;
    count += p.quantite;

    list.innerHTML += `
      <div class="panier-item">
        <h4>${p.nom}</h4>
        <p>${p.prix} € x ${p.quantite}</p>
        <button onclick="panier[${i}].quantite--; afficherPanier()">-</button>
        <button onclick="panier[${i}].quantite++; afficherPanier()">+</button>
      </div>
    `;
  });

  if (totalBox) totalBox.textContent = total.toFixed(2);
  if (countBox) countBox.textContent = count;
}

// ===== LOGIN =====
function getAdminPassword() {
  return localStorage.getItem("adminPassword") || "1234";
}

function loginAdmin() {
  const u = document.getElementById("username").value;
  const p = document.getElementById("password").value;

  if (u === "admin" && p === getAdminPassword()) {
    localStorage.setItem("adminLogged", "yes");
    window.location.href = "dashboard.html";
  } else {
    alert("Login incorrect");
  }
}

function logoutAdmin() {
  localStorage.removeItem("adminLogged");
}

function requireAdmin() {
  if (localStorage.getItem("adminLogged") !== "yes") {
    window.location.href = "login.html";
  }
}

// ===== PASSWORD =====
function togglePassword() {
  const pass = document.getElementById("password");
  pass.type = pass.type === "password" ? "text" : "password";
}

// =====================
// 🔥 CONTACT BACKEND
// =====================

function sendContactMessage() {
  const name = document.getElementById("contact-name").value;
  const email = document.getElementById("contact-email").value;
  const message = document.getElementById("contact-message").value;

  if (!name || !email || !message) {
    alert("Remplir tous les champs");
    return;
  }

  fetch("/api/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      email,
      message,
      date: new Date().toLocaleString()
    })
  })
  .then(() => {
    alert("Message envoyé");

    document.getElementById("contact-name").value = "";
    document.getElementById("contact-email").value = "";
    document.getElementById("contact-message").value = "";
  });
}

function renderContactMessages() {
  const box = document.getElementById("admin-messages");
  if (!box) return;

  fetch("/api/messages")
    .then(res => res.json())
    .then(data => {
      if (data.length === 0) {
        box.innerHTML = "<p>Aucun message</p>";
        return;
      }

      box.innerHTML = "";

      data.forEach(msg => {
        box.innerHTML += `
          <div class="contact-message-card">
            <h4>${msg.name}</h4>
            <small>${msg.email} | ${msg.date}</small>
            <p>${msg.message}</p>
          </div>
        `;
      });
    });
}

// =====================
// 🔥 PRODUITS BACKEND
// =====================

function addDashboardProduct() {
  const name = document.getElementById("new-name").value;
  const desc = document.getElementById("new-desc").value;
  const price = document.getElementById("new-price").value;
  const image = document.getElementById("new-image").value;

  fetch("/api/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, desc, price, image })
  })
  .then(() => {
    alert("Produit ajouté");
    renderDashboardProducts();
  });
}

function renderDashboardProducts() {
  const box = document.getElementById("dashboard-products");
  if (!box) return;

  fetch("/api/products")
    .then(res => res.json())
    .then(data => {
      box.innerHTML = "";

      data.forEach(p => {
        box.innerHTML += `
          <div class="admin-product">
            <img src="${p.image}">
            <div>
              <h4>${p.name}</h4>
              <p>${p.price} €</p>
            </div>
          </div>
        `;
      });
    });
}

// ===== INIT =====
afficherPanier();
function viderPanier() {
  panier.length = 0;   // كنفرغ array
  afficherPanier();    // كنعاود نعرض panier
  afficherMessage("Panier vidé"); // message صغير
}// ===== SEARCH + PRICE FILTER =====

function filterProducts() {
  const searchInput = document.getElementById("search-product");
  const minInput = document.getElementById("min-price");
  const maxInput = document.getElementById("max-price");

  const search = searchInput ? searchInput.value.toLowerCase().trim() : "";
  const min = minInput && minInput.value !== "" ? parseFloat(minInput.value) : 0;
  const max = maxInput && maxInput.value !== "" ? parseFloat(maxInput.value) : Infinity;

  const products = document.querySelectorAll(".product-card");

  products.forEach(card => {
    const name = card.dataset.name.toLowerCase();
    const price = parseFloat(card.dataset.price);

    const matchName = name.includes(search);
    const matchPrice = price >= min && price <= max;

    if (matchName && matchPrice) {
      card.classList.remove("hide");
    } else {
      card.classList.add("hide");
    }
  });
}