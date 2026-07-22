/* =========================================================
   RANGKAI KRIYA — app.js
   Semua interaksi situs: menu mobile, animasi scroll,
   filter produk (belanja.html), dan keranjang sederhana.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initActiveNav();
  initScrollReveal();
  initFilters();
  initCart();
  initContactForm();
  initProductSlider();
});

/* ---------- Menu mobile ---------- */
function initMobileNav(){
  const burger = document.querySelector('.burger');
  const links = document.querySelector('.nav-links');
  if(!burger || !links) return;
  burger.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    burger.setAttribute('aria-expanded', isOpen);
  });
}

/* ---------- Tandai menu aktif sesuai halaman ---------- */
function initActiveNav(){
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if(href === path) a.classList.add('active');
  });
}

/* ---------- Animasi muncul saat discroll ---------- */
function initScrollReveal(){
  const items = document.querySelectorAll('.reveal');
  if(!items.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  items.forEach(el => obs.observe(el));
}

/* ---------- Filter kategori produk (halaman belanja.html) ----------
   GANTI: sesuaikan nama kategori data-category di HTML dengan
   kategori produk asli kamu. */
function initFilters(){
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('[data-category]');
  if(!buttons.length) return;
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      cards.forEach(card => {
        const show = cat === 'semua' || card.dataset.category === cat;
        card.style.display = show ? '' : 'none';
      });
    });
  });
}

/* ---------- Keranjang belanja sederhana (front-end saja) ----------
   Disimpan di localStorage supaya bertahan saat halaman di-refresh.
   GANTI: kalau nanti kamu pakai sistem pembayaran/e-commerce asli
   (mis. Tokopedia/Shopee/WhatsApp order), fungsi addToCart bisa
   diarahkan ke sana. */
function initCart(){
  updateCartCount();
  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const name = btn.dataset.name || 'Produk';
      addToCart(name);
      const original = btn.textContent;
      btn.textContent = 'Ditambahkan ✓';
      setTimeout(() => { btn.textContent = original; }, 1200);
    });
  });
}

function addToCart(name){
  const cart = JSON.parse(localStorage.getItem('rk_cart') || '[]');
  cart.push(name);
  localStorage.setItem('rk_cart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount(){
  const cart = JSON.parse(localStorage.getItem('rk_cart') || '[]');
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = cart.length;
  });
}

/* ---------- Slider produk (Beranda) ----------
   Menampilkan produk satu per satu dengan geser otomatis.
   GANTI: atur kecepatan geser lewat atribut data-autoplay (dalam milidetik)
   pada elemen .product-slider di index.html. */
function initProductSlider(){
  const slider = document.querySelector('.product-slider');
  if(!slider) return;

  const track = slider.querySelector('.slider-track');
  const slides = Array.from(slider.querySelectorAll('.slide'));
  const dotsWrap = slider.querySelector('.slider-dots');
  const prevBtn = slider.querySelector('.slider-arrow.prev');
  const nextBtn = slider.querySelector('.slider-arrow.next');
  if(!slides.length) return;

  let current = 0;
  const autoplayDelay = parseInt(slider.dataset.autoplay, 10) || 4500;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer = null;

  // buat titik navigasi (dots) sesuai jumlah slide
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Ke produk ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  function render(){
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function goTo(index){
    current = (index + slides.length) % slides.length;
    render();
    resetAutoplay();
  }

  function next(){ goTo(current + 1); }
  function prev(){ goTo(current - 1); }

  function startAutoplay(){
    if(reduceMotion || slides.length < 2) return; // hormati preferensi kurangi animasi
    timer = setInterval(next, autoplayDelay);
  }
  function stopAutoplay(){ clearInterval(timer); }
  function resetAutoplay(){ stopAutoplay(); startAutoplay(); }

  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);

  // jeda otomatis saat pengunjung berinteraksi/hover
  slider.addEventListener('mouseenter', stopAutoplay);
  slider.addEventListener('mouseleave', startAutoplay);
  slider.addEventListener('focusin', stopAutoplay);
  slider.addEventListener('focusout', startAutoplay);

  render();
  startAutoplay();
}

/* ---------- Form kontak (front-end saja) ----------
   GANTI: hubungkan ke email/WhatsApp/backend asli kamu.
   Contoh paling gampang: ganti action form di kontak.html
   menjadi link WhatsApp, atau pakai layanan seperti Formspree. */
function initContactForm(){
  const form = document.querySelector('#contact-form');
  if(!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const status = document.querySelector('#form-status');
    if(status){
      status.textContent = 'Pesan tersimpan (demo). Sambungkan form ini ke email/WhatsApp kamu di app.js.';
    }
    form.reset();
  });
}
