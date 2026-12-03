const gridEl        = document.getElementById("product-grid");
const filterBtns    = document.querySelectorAll(".btn-filter");
const cartCountEl   = document.getElementById("cart-count");
const cartItemCount = document.getElementById("cart-item-count");
const cartItemsEl   = document.getElementById("cart-items");
const cartSubtotal  = document.getElementById("cart-subtotal");
const cartTotalEl   = document.getElementById("cart-total");
const checkoutBtn   = document.getElementById("checkout-btn");
const emptyState    = document.getElementById("empty-state");
const shippingText  = document.getElementById("shipping-text");
const shippingFill  = document.getElementById("shipping-fill");
const searchToggle  = document.getElementById("search-toggle");
const searchBar     = document.getElementById("search-bar");
const searchInput   = document.getElementById("search-input");
const searchClose   = document.getElementById("search-close");

const FREE_SHIPPING_THRESHOLD = 75;
let cart = JSON.parse(localStorage.getItem("atelier_cart")) || [];
let currentFilter = "all";
let currentSearch = "";

function saveCart() { localStorage.setItem("atelier_cart", JSON.stringify(cart)); }
function money(n) { return "$" + n.toFixed(2); }

function stars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  let html = "";
  for (let i = 0; i < full; i++) html += '<i class="bi bi-star-fill"></i>';
  if (half) html += '<i class="bi bi-star-half"></i>';
  const empty = 5 - full - (half ? 1 : 0);
  for (let i = 0; i < empty; i++) html += '<i class="bi bi-star"></i>';
  return html;
}

function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  const toastEl = document.createElement("div");
  const icon = type === "success" ? "check-circle-fill" : "exclamation-circle-fill";
  toastEl.className = `store-toast store-toast-${type}`;
  toastEl.innerHTML = `<i class="bi bi-${icon}"></i><span>${message}</span>`;
  container.appendChild(toastEl);
  requestAnimationFrame(() => toastEl.classList.add("show"));
  setTimeout(() => {
    toastEl.classList.remove("show");
    setTimeout(() => toastEl.remove(), 300);
  }, 2800);
}

function renderProducts() {
  let filtered = PRODUCTS;
  if (currentFilter !== "all") filtered = filtered.filter(p => p.category === currentFilter);
  if (currentSearch) {
    const q = currentSearch.toLowerCase();
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q));
  }
  if (filtered.length === 0) {
    gridEl.innerHTML = "";
    emptyState.classList.remove("d-none");
    return;
  }
  emptyState.classList.add("d-none");

  gridEl.innerHTML = filtered.map(p => `
    <div class="col-12 col-sm-6 col-lg-3">
      <article class="product-card" data-id="${p.id}">
        <div class="product-thumb-wrap">
          <img src="${p.image}" alt="${p.name}" class="product-thumb" loading="lazy">
          ${p.badge ? `<span class="product-badge badge-${p.badge.toLowerCase()}">${p.badge}</span>` : ""}
          <button class="quick-view-btn" data-id="${p.id}" aria-label="Quick view"><i class="bi bi-eye"></i></button>
        </div>
        <div class="product-body">
          <div class="product-brand">${p.brand}</div>
          <h3 class="product-title">${p.name}</h3>
          <div class="product-rating">
            <span class="stars">${stars(p.rating)}</span>
            <span class="rating-text">${p.rating} (${p.reviews})</span>
          </div>
          <div class="d-flex justify-content-between align-items-center mt-auto pt-2">
            <div>
              <span class="product-price">${money(p.price)}</span>
              ${p.oldPrice ? `<span class="product-old-price">${money(p.oldPrice)}</span>` : ""}
            </div>
            <button class="btn btn-add-cart add-to-cart" data-id="${p.id}" aria-label="Add to cart"><i class="bi bi-plus-lg"></i></button>
          </div>
        </div>
      </article>
    </div>
  `).join("");

  gridEl.querySelectorAll(".add-to-cart").forEach(btn =>
    btn.addEventListener("click", e => { e.stopPropagation(); addToCart(Number(btn.dataset.id)); }));
  gridEl.querySelectorAll(".quick-view-btn").forEach(btn =>
    btn.addEventListener("click", e => { e.stopPropagation(); openQuickView(Number(btn.dataset.id)); }));
}

filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderProducts();
  });
});

searchToggle.addEventListener("click", () => {
  searchBar.classList.toggle("open");
  if (searchBar.classList.contains("open")) setTimeout(() => searchInput.focus(), 100);
});
searchClose.addEventListener("click", () => {
  searchBar.classList.remove("open");
  searchInput.value = "";
  currentSearch = "";
  renderProducts();
});
let searchTimeout;
searchInput.addEventListener("input", e => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => { currentSearch = e.target.value.trim(); renderProducts(); }, 200);
});

function openQuickView(productId) {
  const p = PRODUCTS.find(x => x.id === productId);
  if (!p) return;
  document.getElementById("quick-view-body").innerHTML = `
    <div class="col-md-6"><img src="${p.image}" alt="${p.name}" class="quick-view-img"></div>
    <div class="col-md-6">
      <div class="quick-view-body-inner">
        <div class="product-brand">${p.brand}</div>
        <h3 class="mb-2">${p.name}</h3>
        <div class="product-rating mb-3">
          <span class="stars">${stars(p.rating)}</span>
          <span class="rating-text">${p.rating} (${p.reviews} reviews)</span>
        </div>
        <p class="text-muted-custom mb-3">${p.description}</p>
        <div class="mb-3">
          <span class="quick-view-price">${money(p.price)}</span>
          ${p.oldPrice ? `<span class="product-old-price">${money(p.oldPrice)}</span>` : ""}
        </div>
        <button class="btn btn-primary-custom w-100 add-from-quick" data-id="${p.id}">
          <i class="bi bi-bag-plus"></i> Add to Cart
        </button>
      </div>
    </div>
  `;
  const modal = new bootstrap.Modal(document.getElementById("quickViewModal"));
  modal.show();
  document.querySelector(".add-from-quick").addEventListener("click", () => {
    addToCart(p.id);
    modal.hide();
  });
}

function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  const existing = cart.find(i => i.id === productId);
  if (existing) existing.quantity += 1;
  else cart.push({ ...product, quantity: 1 });
  saveCart(); renderCart();
  showToast(`${product.name} added to cart`, "success");
}

function removeFromCart(productId) {
  cart = cart.filter(i => i.id !== productId);
  saveCart(); renderCart();
}

function changeQuantity(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) removeFromCart(productId);
  else { saveCart(); renderCart(); }
}

function renderCart() {
  const totalCount = cart.reduce((s, i) => s + i.quantity, 0);
  cartCountEl.textContent = totalCount;
  cartItemCount.textContent = `${totalCount} item${totalCount !== 1 ? "s" : ""}`;

  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : 9.99;
  const total = subtotal + shipping;

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  shippingFill.style.width = progress + "%";

  if (subtotal === 0) shippingText.innerHTML = `Add ${money(FREE_SHIPPING_THRESHOLD)} more for free shipping`;
  else if (remaining > 0) shippingText.innerHTML = `Add <strong>${money(remaining)}</strong> more for free shipping`;
  else shippingText.innerHTML = `🎉 <strong>You've unlocked free shipping!</strong>`;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<div class="cart-empty"><i class="bi bi-bag"></i><h6>Your cart is empty</h6><p class="small">Discover something you'll love.</p></div>`;
    cartSubtotal.textContent = money(0);
    cartTotalEl.textContent = money(0);
    return;
  }

  cartItemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" class="cart-item-thumb">
      <div class="cart-item-info"><h6>${item.name}</h6><small>${money(item.price)}</small></div>
      <div class="cart-item-actions">
        <button class="cart-qty-btn dec" data-id="${item.id}" aria-label="Decrease">−</button>
        <span class="cart-qty-value">${item.quantity}</span>
        <button class="cart-qty-btn inc" data-id="${item.id}" aria-label="Increase">+</button>
        <button class="btn btn-sm text-danger remove" data-id="${item.id}" aria-label="Remove"><i class="bi bi-trash"></i></button>
      </div>
    </div>
  `).join("");

  cartSubtotal.textContent = money(subtotal);
  cartTotalEl.textContent = money(total);

  cartItemsEl.querySelectorAll(".inc").forEach(b =>
    b.addEventListener("click", () => changeQuantity(Number(b.dataset.id), +1)));
  cartItemsEl.querySelectorAll(".dec").forEach(b =>
    b.addEventListener("click", () => changeQuantity(Number(b.dataset.id), -1)));
  cartItemsEl.querySelectorAll(".remove").forEach(b =>
    b.addEventListener("click", () => removeFromCart(Number(b.dataset.id))));
}

checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) { showToast("Your cart is empty", "error"); return; }
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 9.99;
  const grand = subtotal + shipping;
  if (confirm(`Order total: ${money(grand)}\n\nConfirm your order?`)) {
    showToast("✅ Order placed successfully!", "success");
    cart = []; saveCart(); renderCart();
    bootstrap.Offcanvas.getInstance(document.getElementById("cartDrawer"))?.hide();
  }
});

renderProducts();
renderCart();