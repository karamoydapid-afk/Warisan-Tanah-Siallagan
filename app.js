const TOKOPEDIA_URL = "https://tk.tokopedia.com/ZS9m64F6x/"; // Ganti dengan URL toko Tokopedia Anda
const STORAGE_CART = "tomok_multi_cart";
const PRODUCTS = [
  {
    id: 1,
    name: "Kopi Arabika Toba",
    price: 85000,
    category: "Kopi",
    badge: "Bestseller",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Coffee%20beans%20from%20Tasikmalaya%2020170518.jpg",
    description: "Kopi Arabika pilihan dari kawasan Toba yang diproses untuk mempertahankan aroma alami. Rasanya lembut, sedikit cokelat, dengan sentuhan buah yang cocok untuk diseduh manual maupun kopi tubruk."
  },
  {
    id: 2,
    name: "Gummy Kopi Premium",
    price: 45000,
    category: "Makanan",
    badge: "Inovasi",
    image: "img/gummy-coffee.jpeg",
    description: "Camilan modern yang terinspirasi dari kopi lokal. Cocok untuk oleh-oleh ringan, mudah dibawa, dan menjadi cara baru mengenalkan cita rasa kopi Tomok kepada generasi muda."
  },
  {
    id: 3,
    name: "Ulos Ragi Hotang",
    price: 320000,
    category: "Kain",
    badge: "Budaya",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Ceremonial%20cloth%20(ulos)%20from%20Batak,%20Indonesia,%20Honolulu%20Museum%20of%20Art,%205099.1.JPG",
    description: "Kain ulos bernuansa tradisional Batak yang melambangkan ikatan, doa, dan penghormatan. Setiap motif membawa cerita tentang keluarga, adat, dan kehangatan masyarakat Toba."
  },
  {
    id: 4,
    name: "Ukiran Gorga Batak",
    price: 175000,
    category: "Kerajinan",
    badge: "Handmade",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Tomok,%20Toba%20Samosir%20(14).JPG",
    description: "Dekorasi bermotif gorga yang terinspirasi dari ornamen rumah adat Batak. Produk ini cocok menjadi pajangan rumah, hadiah, atau penanda ruang bernuansa budaya."
  },
  {
    id: 5,
    name: "Andaliman Samosir",
    price: 35000,
    category: "Rempah",
    badge: "Lokal",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Andaliman%20is%20Batak%20Pepper.jpg",
    description: "Rempah khas Batak dengan aroma citrus yang segar dan sensasi hangat yang unik. Andaliman membuat masakan ikan, sambal, dan hidangan khas Toba terasa lebih hidup."
  },
  {
    id: 6,
    name: "Kopi Luwak Toba",
    price: 180000,
    category: "Kopi",
    badge: "Premium",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Coffee%20beans%20from%20Tasikmalaya%20in%20a%20glass%20container%2020170518.jpg",
    description: "Varian kopi premium untuk penikmat rasa yang lebih halus dan kompleks. Cocok dijadikan hadiah eksklusif atau koleksi rasa dari kawasan Danau Toba."
  }
];
const CATEGORIES = ["Semua", "Kopi", "Makanan", "Kain", "Kerajinan", "Rempah"];

let cart = JSON.parse(localStorage.getItem(STORAGE_CART) || "[]");
let activeCategory = "Semua";
let activeProduct = null;
let modalQty = 1;

const byId = id => document.getElementById(id);
const rupiah = value => "Rp " + Number(value).toLocaleString("id-ID");
const QR_INSTAGRAM = "https://www.instagram.com/toba.nabasa?igsh=bXhteGU3MnE0c2hh&utm_source=qr";
const productUrl = id => QR_INSTAGRAM;

function saveCart(){localStorage.setItem(STORAGE_CART,JSON.stringify(cart))}
function showToast(message){
  const toast=byId("toast"); if(!toast)return;
  toast.textContent=message; toast.classList.add("show");
  clearTimeout(showToast.timer); showToast.timer=setTimeout(()=>toast.classList.remove("show"),2200);
}
function openMenu(){byId("mobilePanel")?.classList.add("open");byId("shade")?.classList.add("open");document.body.classList.add("locked")}
function closeLayers(){byId("mobilePanel")?.classList.remove("open");byId("cartDrawer")?.classList.remove("open");byId("shade")?.classList.remove("open");document.body.classList.remove("locked")}
function toggleCart(){
  const drawer=byId("cartDrawer"); if(!drawer)return;
  const opening=!drawer.classList.contains("open");
  drawer.classList.toggle("open"); byId("shade")?.classList.toggle("open",opening); document.body.classList.toggle("locked",opening); renderCart();
}
function renderCart(){
  const badge=byId("cartBadge");
  const totalQty=cart.reduce((sum,item)=>sum+item.qty,0);
  if(badge){badge.textContent=totalQty;badge.classList.toggle("show",totalQty>0)}
  const items=byId("cartItems"), total=byId("cartTotal"); if(!items||!total)return;
  if(!cart.length){items.innerHTML=`<div class="cart-empty">Keranjang masih kosong.<br>Pilih produk Tomok favorit Anda.</div>`;total.textContent="Rp 0";return}
  items.innerHTML=cart.map(item=>`
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}">
      <div>
        <div class="cart-name">${item.name}</div>
        <div class="cart-price">${rupiah(item.price)}</div>
        <div class="qty">
          <button type="button" onclick="changeCartQty(${item.id},-1)">-</button>
          <span>${item.qty}</span>
          <button type="button" onclick="changeCartQty(${item.id},1)">+</button>
        </div>
      </div>
      <button class="remove-btn" type="button" onclick="removeFromCart(${item.id})" aria-label="Hapus ${item.name}">x</button>
    </div>`).join("");
  total.textContent=rupiah(cart.reduce((sum,item)=>sum+item.price*item.qty,0));
}
function addToCart(id,qty=1){
  const product=PRODUCTS.find(item=>item.id===id); if(!product)return;
  const item=cart.find(entry=>entry.id===id);
  if(item)item.qty+=qty;else cart.push({...product,qty});
  saveCart();renderCart();showToast(`${product.name} masuk keranjang`);
}
function changeCartQty(id,delta){
  const item=cart.find(entry=>entry.id===id); if(!item)return;
  item.qty+=delta; if(item.qty<=0)cart=cart.filter(entry=>entry.id!==id);
  saveCart();renderCart();
}
function removeFromCart(id){cart=cart.filter(item=>item.id!==id);saveCart();renderCart()}
function clearCart(){cart=[];saveCart();renderCart();showToast("Keranjang dikosongkan")}
function checkoutWhatsApp(){
  if(!cart.length){showToast("Keranjang masih kosong");return}
  showToast("Mengarahkan ke Tokopedia...");
  setTimeout(()=>window.open(TOKOPEDIA_URL,"_blank","noopener"),600);
}
function checkoutTokopedia(){checkoutWhatsApp()}

function renderFilters(){
  const target=byId("filterPills"); if(!target)return;
  target.innerHTML=CATEGORIES.map(category=>`<button class="pill ${category===activeCategory?"active":""}" type="button" onclick="setCategory('${category}')">${category}</button>`).join("");
}
function setCategory(category){activeCategory=category;renderFilters();renderProducts()}
function filterProducts(){renderProducts()}
function renderProducts(){
  const grid=byId("productGrid"); if(!grid)return;
  const search=byId("searchInput")?.value.trim().toLowerCase()||"";
  const limit=Number(grid.dataset.limit||PRODUCTS.length);
  const list=PRODUCTS.filter(product=>{
    const category=activeCategory==="Semua"||product.category===activeCategory;
    const query=!search||`${product.name} ${product.category} ${product.description}`.toLowerCase().includes(search);
    return category&&query;
  }).slice(0,limit);
  grid.innerHTML=list.length?list.map(product=>`
    <article class="product-card reveal">
      <button type="button" onclick="openProduct(${product.id})" style="all:unset;display:block;cursor:pointer;width:100%">
        <div class="product-media">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
          ${product.badge?`<span class="badge">${product.badge}</span>`:""}
        </div>
        <div class="product-body">
          <div class="product-category">${product.category}</div>
          <h3 class="product-name">${product.name}</h3>
          <p class="product-desc">${product.description}</p>
          <div class="product-bottom">
            <span class="price">${rupiah(product.price)}</span>
            <button class="small-btn" type="button" onclick="event.stopPropagation();addToCart(${product.id})">+ Keranjang</button>
          </div>
        </div>
      </button>
    </article>`).join(""):`<div class="empty-state">Produk tidak ditemukan. Coba kata kunci atau kategori lain.</div>`;
  observeReveals();
}
function renderQrCards(){
  const grid=byId("qrGrid"); if(!grid)return;
  // Tampilkan satu QR besar untuk Instagram @toba.nabasa
  grid.innerHTML=`
    <div class="qr-card" style="grid-column:1/-1;max-width:260px;margin:0 auto">
      <div class="qr-box" id="qr-instagram" style="width:160px;height:160px;margin:0 auto 12px"></div>
      <div class="qr-name">@toba.nabasa</div>
      <div class="qr-price">Instagram Warisan Tanah Siallagan</div>
    </div>`;
  setTimeout(()=>drawQr(byId("qr-instagram"),QR_INSTAGRAM,146),0);
}
function drawQr(element,text,size){
  if(!element)return;
  if(!window.QRCode){element.textContent="QR";return}
  element.innerHTML="";
  new QRCode(element,{text,width:size,height:size,colorDark:"#17110e",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.M});
}
function openProduct(id,updateHash=true){
  const product=PRODUCTS.find(item=>item.id===id); if(!product)return;
  activeProduct=product; modalQty=1;
  byId("modalImage").src=product.image; byId("modalImage").alt=product.name;
  byId("modalCategory").textContent=product.category; byId("modalName").textContent=product.name;
  byId("modalDescription").textContent=product.description; byId("modalPrice").textContent=rupiah(product.price);
  byId("modalQty").textContent=modalQty; drawQr(byId("modalQrBox"),productUrl(product.id),90);
  byId("productModal").classList.add("open"); document.body.classList.add("locked");
  if(updateHash)history.replaceState(null,"",`#product-${product.id}`);
}
function closeModal(){
  byId("productModal")?.classList.remove("open"); document.body.classList.remove("locked");
  if(location.hash.startsWith("#product-"))history.replaceState(null,"",location.pathname+location.search);
}
function closeModalFromBackdrop(event){if(event.target===byId("productModal"))closeModal()}
function changeModalQty(delta){modalQty=Math.max(1,modalQty+delta);byId("modalQty").textContent=modalQty}
function addModalToCart(){if(!activeProduct)return;addToCart(activeProduct.id,modalQty);closeModal()}

let revealObserver;
function observeReveals(){
  if(!revealObserver)return;
  document.querySelectorAll(".reveal:not(.visible)").forEach(el=>revealObserver.observe(el));
}
function initActiveNav(){
  const page=(location.pathname.split("/").pop()||"index.html").toLowerCase();
  document.querySelectorAll("[data-nav]").forEach(link=>{
    const target=link.getAttribute("href").split("#")[0]||"index.html";
    link.classList.toggle("active",target.toLowerCase()===page);
  });
}
function init(){
  revealObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");revealObserver.unobserve(entry.target)}})
  },{threshold:.12});
  initActiveNav(); renderCart(); renderFilters(); renderProducts(); renderQrCards(); observeReveals();
  window.addEventListener("scroll",()=>byId("nav")?.classList.toggle("scrolled",scrollY>40),{passive:true});
  window.addEventListener("keydown",event=>{if(event.key==="Escape"){closeModal();closeLayers()}});
  window.addEventListener("hashchange",()=>{const match=location.hash.match(/^#product-(\d+)/);if(match)openProduct(Number(match[1]),false)});
  const initial=location.hash.match(/^#product-(\d+)/); if(initial)setTimeout(()=>openProduct(Number(initial[1]),false),250);
}
document.addEventListener("DOMContentLoaded",init);
