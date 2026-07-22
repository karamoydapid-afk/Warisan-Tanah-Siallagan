/* ============================================================
   Rangkai Kriya — app.js
   Semua logika interaktif website: menu mobile, navbar scroll,
   render produk, filter & pencarian, keranjang belanja,
   modal quick-view, checkout via WhatsApp, dan animasi reveal.
   ============================================================ */

/* --------------------------------------------------------
   TODO: ganti nomor WhatsApp toko dengan nomor asli (format 62xxxxxxxxxx)
-------------------------------------------------------- */
const WHATSAPP_NUMBER = "6280000000000";

/* --------------------------------------------------------
   DATA PRODUK
   TODO: ganti nama, harga, deskripsi, kategori, dan path gambar
   dengan produk asli. Path gambar mengarah ke folder img/ —
   letakkan foto produkmu di sana dengan nama file yang sama,
   atau ubah path-nya sesuai nama file fotomu.
-------------------------------------------------------- */
const PRODUCTS = [
  {
    id: "ulos-ragihotang",
    name: "Ulos Ragi Hotang",
    category: "tenun",
    price: 450000,
    badge: "Favorit",
    desc: "Tenun ulos motif Ragi Hotang, ditenun tangan oleh pengrajin di Samosir.",
    img: "img/produk-ulos-ragihotang.jpg"
  },
  {
    id: "ulos-sadum",
    name: "Ulos Sadum",
    category: "tenun",
    price: 380000,
    badge: "",
    desc: "Ulos Sadum dengan warna cerah, biasa dipakai dalam acara sukacita.",
    img: "img/produk-ulos-sadum.jpg"
  },
  {
    id: "anyaman-tas-pandan",
    name: "Tas Anyaman Pandan",
    category: "anyaman",
    price: 165000,
    badge: "Baru",
    desc: "Tas harian dari anyaman daun pandan kering, kuat dan ringan dibawa.",
    img: "img/produk-tas-pandan.jpg"
  },
  {
    id: "anyaman-tikar",
    name: "Tikar Anyaman Rotan",
    category: "anyaman",
    price: 220000,
    badge: "",
    desc: "Tikar rotan buatan tangan, cocok untuk lantai atau alas duduk.",
    img: "img/produk-tikar-rotan.jpg"
  },
  {
    id: "ukiran-gorga",
    name: "Panel Ukiran Gorga",
    category: "ukiran",
    price: 310000,
    badge: "",
    desc: "Ukiran kayu motif Gorga khas rumah adat Batak, untuk hiasan dinding.",
    img: "img/produk-ukiran-gorga.jpg"
  },
  {
    id: "ukiran-miniatur-bolon",
    name: "Miniatur Rumah Bolon",
    category: "ukiran",
    price: 275000,
    badge: "Baru",
    desc: "Miniatur rumah adat Batak, diukir tangan dari kayu lokal.",
    img: "img/produk-miniatur-bolon.jpg"
  }
];

/* --------------------------------------------------------
   STATE KERANJANG (disimpan di localStorage agar tidak
   hilang saat halaman ditutup/di-refresh)
-------------------------------------------------------- */
let cart = loadCart();

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem("rk_cart")) || {};
  } catch (e) {
    return {};
  }
}

function saveCart() {
  localStorage.setItem("rk_cart", JSON.stringify(cart));
}

function formatRupiah(n) {
  return "Rp" + n.toLocaleString("id-ID");
}

/* --------------------------------------------------------
   NAVBAR: efek scroll + menu mobile
-------------------------------------------------------- */
const siteNav = document.getElementById("siteNav");
const menuBtn = document.getElementById("menuBtn");
const mobilePanel = document.getElementById("mobilePanel");
const shade = document.getElementById("shade");

window.addEventListener("scroll", () => {
  siteNav.classList.toggle("scrolled", window.scrollY > 40);
});

function openMobilePanel() {
  mobilePanel.classList.add("open");
  shade.classList.add("open");
  document.body.classList.add("locked");
}
function closeMobilePanel() {
  mobilePanel.classList.remove("open");
  if (!cartDrawer.classList.contains("open") && !productModal.classList.contains("open")) {
    shade.classList.remove("open");
    document.body.classList.remove("locked");
  }
}
if (menuBtn) menuBtn.addEventListener("click", openMobilePanel);
mobilePanel.querySelectorAll("a").forEach(a => a.addEventListener("click", closeMobilePanel));

/* --------------------------------------------------------
   KERANJANG: buka/tutup drawer
-------------------------------------------------------- */
const cartBtn = document.getElementById("cartBtn");
const cartDrawer = document.getElementById("cartDrawer");
const closeCartBtn = document.getElementById("closeCart");
const clearCartBtn = document.getElementById("clearCartBtn");
const checkoutBtn = document.getElementById("checkoutBtn");

function openCart() {
  cartDrawer.classList.add("open");
  shade.classList.add("open");
  document.body.classList.add("locked");
}
function closeCart() {
  cartDrawer.classList.remove("open");
  if (!mobilePanel.classList.contains("open") && !productModal.classList.contains("open")) {
    shade.classList.remove("open");
    document.body.classList.remove("locked");
  }
}
if (cartBtn) cartBtn.addEventListener("click", openCart);
if (closeCartBtn) closeCartBtn.addEventListener("click", closeCart);
shade.addEventListener("click", () => {
  closeCart();
  closeMobilePanel();
  closeModal();
});

if (clearCartBtn) {
  clearCartBtn.addEventListener("click", () => {
    cart = {};
    saveCart();
    renderCart();
    showToast("Keranjang dikosongkan");
  });
}

function addToCart(productId, qty = 1) {
  cart[productId] = (cart[productId] || 0) + qty;
  saveCart();
  renderCart();
  const product = PRODUCTS.find(p => p.id === productId);
  showToast((product ? product.name : "Produk") + " ditambahkan ke keranjang");
}

function removeFromCart(productId) {
  delete cart[productId];
  saveCart();
  renderCart();
}

function changeQty(productId, delta) {
  if (!cart[productId]) return;
  cart[productId] += delta;
  if (cart[productId] <= 0) delete cart[productId];
  saveCart();
  renderCart();
}

function renderCart() {
  const body = document.getElementById("cartBody");
  const badge = document.getElementById("cartBadge");
  const subtotalEl = document.getElementById("cartSubtotal");
  const ids = Object.keys(cart);

  const totalQty = ids.reduce((sum, id) => sum + cart[id], 0);
  badge.textContent = totalQty;
  badge.classList.toggle("show", totalQty > 0);

  if (ids.length === 0) {
    body.innerHTML = '<div class="cart-empty">Keranjangmu masih kosong.</div>';
    subtotalEl.textContent = formatRupiah(0);
    return;
  }

  let subtotal = 0;
  body.innerHTML = ids.map(id => {
    const p = PRODUCTS.find(prod => prod.id === id);
    if (!p) return "";
    const qty = cart[id];
    subtotal += p.price * qty;
    return `
      <div class="cart-item">
        <img src="${p.img}" alt="${p.name}">
        <div>
          <div class="cart-name">${p.name}</div>
          <div class="cart-price">${formatRupiah(p.price)}</div>
          <div class="qty">
            <button onclick="changeQty('${p.id}', -1)">-</button>
            <span>${qty}</span>
            <button onclick="changeQty('${p.id}', 1)">+</button>
          </div>
        </div>
        <button class="remove-btn" onclick="removeFromCart('${p.id}')">✕</button>
      </div>
    `;
  }).join("");

  subtotalEl.textContent = formatRupiah(subtotal);
}

if (checkoutBtn) {
  checkoutBtn.addEventListener("click", () => {
    const ids = Object.keys(cart);
    if (ids.length === 0) {
      showToast("Keranjang masih kosong");
      return;
    }
    let message = "Halo Rangkai Kriya, saya ingin memesan:\n";
    let subtotal = 0;
    ids.forEach(id => {
      const p = PRODUCTS.find(prod => prod.id === id);
      if (!p) return;
      const qty = cart[id];
      subtotal += p.price * qty;
      message += `- ${p.name} x${qty} (${formatRupiah(p.price * qty)})\n`;
    });
    message += `\nTotal: ${formatRupiah(subtotal)}`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  });
}

/* --------------------------------------------------------
   PRODUK: render grid, filter kategori, pencarian
-------------------------------------------------------- */
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const filterPills = document.getElementById("filterPills");
let activeFilter = "semua";

function renderProducts() {
  if (!productGrid) return;
  const query = (searchInput ? searchInput.value : "").toLowerCase().trim();

  const filtered = PRODUCTS.filter(p => {
    const matchesFilter = activeFilter === "semua" || p.category === activeFilter;
    const matchesQuery = !query || p.name.toLowerCase().includes(query) || p.desc.toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });

  if (filtered.length === 0) {
    productGrid.innerHTML = '<div class="empty-state">Produk tidak ditemukan. Coba kata kunci lain.</div>';
    return;
  }

  productGrid.innerHTML = filtered.map(p => `
    <div class="product-card">
      <div class="product-media">
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ""}
        <img src="${p.img}" alt="${p.name}" onclick="openModal('${p.id}')">
      </div>
      <div class="product-body">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <p class="product-desc">${p.desc}</p>
        <div class="product-bottom">
          <span class="price">${formatRupiah(p.price)}</span>
          <button class="small-btn" onclick="addToCart('${p.id}')">+ Keranjang</button>
        </div>
      </div>
    </div>
  `).join("");
}

if (searchInput) searchInput.addEventListener("input", renderProducts);
if (filterPills) {
  filterPills.querySelectorAll(".pill").forEach(pill => {
    pill.addEventListener("click", () => {
      filterPills.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      activeFilter = pill.dataset.filter;
      renderProducts();
    });
  });
}

/* --------------------------------------------------------
   MODAL QUICK-VIEW PRODUK
-------------------------------------------------------- */
const productModal = document.getElementById("productModal");
const closeModalBtn = document.getElementById("closeModal");
const modalAddBtn = document.getElementById("modalAddBtn");
let currentModalProduct = null;

function openModal(productId) {
  const p = PRODUCTS.find(prod => prod.id === productId);
  if (!p) return;
  currentModalProduct = p.id;
  document.getElementById("modalImg").src = p.img;
  document.getElementById("modalImg").alt = p.name;
  document.getElementById("modalCategory").textContent = p.category;
  document.getElementById("modalName").textContent = p.name;
  document.getElementById("modalDesc").textContent = p.desc;
  document.getElementById("modalPrice").textContent = formatRupiah(p.price);
  productModal.classList.add("open");
  shade.classList.add("open");
  document.body.classList.add("locked");
}

function closeModal() {
  productModal.classList.remove("open");
  if (!cartDrawer.classList.contains("open") && !mobilePanel.classList.contains("open")) {
    shade.classList.remove("open");
    document.body.classList.remove("locked");
  }
}

if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
if (modalAddBtn) {
  modalAddBtn.addEventListener("click", () => {
    if (currentModalProduct) {
      addToCart(currentModalProduct);
      closeModal();
    }
  });
}

/* --------------------------------------------------------
   TOAST NOTIFIKASI
-------------------------------------------------------- */
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

/* --------------------------------------------------------
   ANIMASI REVEAL SAAT SCROLL
-------------------------------------------------------- */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

/* --------------------------------------------------------
   INISIALISASI
-------------------------------------------------------- */
renderProducts();
renderCart();
