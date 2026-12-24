const AUTH_TOKEN_KEY = 'minimalist-assignment4-token';
const AUTH_USER_KEY = 'minimalist-assignment4-user';
const CART_KEY = 'minimalist-assignment4-cart';
let cart = readCart();
let products = [];

class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

async function apiRequest(path, options = {}) {
  const headers = { Accept: 'application/json', ...(options.headers || {}) };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  const token = sessionStorage.getItem(AUTH_TOKEN_KEY);
  if (token) headers.Authorization = `Bearer ${token}`;
  let response;
  try {
    response = await fetch(`/api${path}`, { ...options, headers });
  } catch {
    throw new ApiError('The shop server could not be reached. Start the server and try again.', 0);
  }
  let payload = {};
  try { payload = await response.json(); } catch {}
  if (!response.ok) throw new ApiError(payload.error || 'The request could not be completed.', response.status);
  return payload;
}

function readCart() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(CART_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter((item) => item && typeof item.productId === 'string' && Number.isInteger(item.quantity) && item.quantity > 0) : [];
  } catch { return []; }
}

function saveCart() {
  sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCartCount();
}

function money(amount) {
  return `₹ ${new Intl.NumberFormat('en-IN').format(amount)}`;
}

function makeElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function storedUser() {
  try { return JSON.parse(sessionStorage.getItem(AUTH_USER_KEY) || 'null'); } catch { return null; }
}

function renderCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll('.cart-count').forEach((badge) => {
    badge.textContent = String(count);
    const link = badge.closest('a');
    if (link) link.setAttribute('aria-label', `Shopping cart, ${count} ${count === 1 ? 'item' : 'items'}`);
  });
}

function renderAccountLink() {
  const target = document.querySelector('.header-actions, .cart-navigation, .compact-header');
  if (!target || target.querySelector('.account-link')) return;
  const user = storedUser();
  if (user) {
    const signOut = makeElement('button', 'account-link account-button', 'Sign out');
    signOut.type = 'button';
    signOut.dataset.signOut = 'true';
    target.prepend(signOut);
  } else {
    const link = makeElement('a', 'account-link', 'Login / Register');
    link.href = 'login.html';
    target.prepend(link);
  }
}

function renderProducts(items) {
  const grid = document.querySelector('[data-product-grid]');
  if (!grid) return;
  grid.replaceChildren();
  items.forEach((product) => {
    const col = makeElement('div', 'col');
    const card = makeElement('article', 'card product-card h-100');
    const imageLink = makeElement('a', 'product-image-link');
    imageLink.href = `product.html?id=${encodeURIComponent(product._id)}`;
    const image = makeElement('img', 'card-img-top product-image');
    image.src = product.image;
    image.alt = product.name;
    image.loading = 'lazy';
    imageLink.append(image, makeElement('span', 'product-badge', product.badge || 'Best Seller'));
    const info = makeElement('div', 'card-body product-info');
    const title = makeElement('h3', 'product-name');
    const titleLink = makeElement('a', '', product.name);
    titleLink.href = imageLink.href;
    title.append(titleLink);
    info.append(title, makeElement('p', 'product-concern', product.description), makeElement('p', 'product-size', product.size));
    const price = makeElement('p', 'product-price');
    price.append(document.createTextNode(`${money(product.price)} `), makeElement('s', '', money(product.originalPrice)));
    const add = makeElement('button', 'btn btn-dark add-to-cart', 'Add to Cart');
    add.type = 'button';
    add.dataset.addToCart = product._id;
    add.setAttribute('aria-label', `Add ${product.name} to cart`);
    info.append(price, add);
    card.append(imageLink, info);
    col.append(card);
    grid.append(col);
  });
}

async function loadCatalog() {
  try {
    const result = await apiRequest('/products');
    products = result.products;
    renderProducts(products);
    if (document.querySelector('[data-cart-items]')) renderCartPage();
    renderCheckoutTotal();
  } catch (error) {
    const grid = document.querySelector('[data-product-grid]');
    if (grid) grid.replaceChildren(makeElement('p', 'catalogue-status', error.message));
    const status = document.querySelector('[data-cart-status]');
    if (status) status.textContent = error.message;
  }
}

async function loadProductDetail() {
  const detail = document.querySelector('[data-product-detail]');
  if (!detail) return;
  const id = new URLSearchParams(location.search).get('id');
  try {
    const payload = id
      ? await apiRequest(`/products/${encodeURIComponent(id)}`)
      : await apiRequest('/products');
    const product = id ? payload.product : payload.products[0];
    if (!product) throw new ApiError('No products are available yet.', 404);
    detail.dataset.productDetail = product._id;
    detail.dataset.defaultProductId = product._id;
    detail.querySelector('.detail-title').textContent = product.name;
    const breadcrumb = detail.querySelector('.breadcrumb .active');
    if (breadcrumb) breadcrumb.textContent = product.name;
    const image = detail.querySelector('.detail-image');
    image.removeAttribute('srcset');
    image.src = product.image;
    image.alt = product.name;
    detail.querySelector('.detail-description').textContent = product.description;
    detail.querySelector('.size-option').textContent = product.size;
    const caption = detail.querySelector('figcaption');
    if (caption) caption.textContent = `${product.name} — ${product.size}`;
    detail.querySelector('.detail-subtitle').textContent = product.sku === 'MIN-001'
      ? 'Deep cleansing for acne-prone, oily skin'
      : 'A best-selling skincare essential for your daily routine.';
    const benefits = detail.querySelector('.detail-benefits');
    const accordions = detail.querySelector('.detail-accordions');
    if (benefits) benefits.hidden = product.sku !== 'MIN-001';
    if (accordions) accordions.hidden = product.sku !== 'MIN-001';
    const price = detail.querySelector('.detail-price');
    price.replaceChildren(document.createTextNode(`${money(product.price)} `), makeElement('s', '', money(product.originalPrice)), document.createTextNode(' 10% Off'));
    const button = detail.querySelector('[data-add-to-cart]');
    button.dataset.addToCart = product._id;
    button.setAttribute('aria-label', `Add ${product.name} to cart`);
  } catch (error) {
    detail.querySelector('.detail-title').textContent = error.message;
  }
}

function addToCart(productId, quantity = 1) {
  const entry = cart.find((item) => item.productId === productId);
  if (entry) entry.quantity += quantity;
  else cart.push({ productId, quantity });
  saveCart();
}

function renderCartPage() {
  const root = document.querySelector('[data-cart-items]');
  if (!root) return;
  const template = document.querySelector('#cart-item-template');
  const joined = cart.map((entry) => ({ ...entry, product: products.find((item) => item._id === entry.productId) })).filter((entry) => entry.product);
  const fragment = document.createDocumentFragment();
  joined.forEach(({ product, productId, quantity }) => {
    const item = template.content.firstElementChild.cloneNode(true);
    const image = item.querySelector('.cart-item-image');
    image.src = product.image;
    image.alt = product.name;
    item.querySelector('.cart-item-name').textContent = product.name;
    item.querySelector('.cart-item-size').textContent = product.size;
    item.querySelector('.cart-item-price').textContent = `${money(product.price)} each`;
    item.querySelector('.cart-line-total').textContent = money(product.price * quantity);
    const input = item.querySelector('.cart-quantity');
    input.value = String(quantity);
    input.setAttribute('aria-label', `Quantity for ${product.name}`);
    input.addEventListener('change', () => {
      const next = Number(input.value);
      if (!Number.isInteger(next) || next < 1 || next > 99) { input.value = String(quantity); return; }
      cart = cart.map((row) => row.productId === productId ? { ...row, quantity: next } : row);
      saveCart();
      renderCartPage();
    });
    item.querySelector('.remove-item').addEventListener('click', () => {
      cart = cart.filter((row) => row.productId !== productId);
      saveCart();
      renderCartPage();
    });
    fragment.append(item);
  });
  root.replaceChildren(fragment);
  const count = joined.reduce((sum, item) => sum + item.quantity, 0);
  const total = joined.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  document.querySelectorAll('[data-cart-total]').forEach((node) => { node.textContent = money(total); });
  const status = document.querySelector('[data-cart-status]');
  if (status) status.textContent = count ? `${count} ${count === 1 ? 'item' : 'items'} in your cart` : 'Your cart is empty. Add a product to get started.';
  const checkout = document.querySelector('.checkout-link');
  if (checkout) checkout.setAttribute('aria-disabled', joined.length ? 'false' : 'true');
}

function renderCheckoutTotal() {
  if (!document.querySelector('[data-checkout-form]')) return;
  const joined = cart.map((entry) => ({ ...entry, product: products.find((item) => item._id === entry.productId) })).filter((entry) => entry.product);
  const total = joined.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  document.querySelectorAll('[data-cart-total]').forEach((node) => { node.textContent = money(total); });
}

async function setupCheckout() {
  const form = document.querySelector('[data-checkout-form]');
  if (!form) return;
  const authRequired = document.querySelector('[data-auth-required]');
  const status = document.querySelector('[data-order-message]');
  const token = sessionStorage.getItem(AUTH_TOKEN_KEY);
  if (!token) {
    form.hidden = true;
    authRequired.hidden = false;
    return;
  }
  let user;
  try {
    ({ user } = await apiRequest('/auth/me'));
  } catch {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    sessionStorage.removeItem(AUTH_USER_KEY);
    form.hidden = true;
    authRequired.hidden = false;
    return;
  }
  authRequired.hidden = true;
  form.hidden = false;
  form.elements.name.value = user.name;
  form.elements.email.value = user.email;
  const rules = {
    name: { regex: /^\s*[A-Za-z][A-Za-z .'-]{1,58}[A-Za-z.]\s*$/, message: 'Enter your full name (at least 3 characters).' },
    phone: { regex: /^03\d{2}-\d{7}$/, message: 'Use the format 03XX-XXXXXXX.' },
    address: { regex: /^[\s\S]{8,300}$/, message: 'Enter a delivery address (8 to 300 characters).' }
  };
  const validate = (input) => {
    const rule = rules[input.name];
    const valid = Boolean(rule && rule.regex.test(input.value.trim()));
    input.classList.toggle('is-invalid', !valid);
    input.setAttribute('aria-invalid', String(!valid));
    const message = input.closest('.form-field')?.querySelector('.field-message');
    if (message) message.textContent = valid ? '' : rule.message;
    return valid;
  };
  Object.keys(rules).forEach((name) => {
    const input = form.elements.namedItem(name);
    input.addEventListener('blur', () => validate(input));
    input.addEventListener('input', () => { if (input.classList.contains('is-invalid')) validate(input); });
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const valid = Object.keys(rules).map((name) => validate(form.elements.namedItem(name))).every(Boolean);
    if (!valid) {
      status.textContent = 'Please correct the highlighted fields before placing your order.';
      form.querySelector('.is-invalid')?.focus();
      return;
    }
    if (!cart.length) { status.textContent = 'Your cart is empty.'; return; }
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    status.textContent = 'Placing your order…';
    try {
      const result = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map(({ productId, quantity }) => ({ productId, quantity })),
          shipping: { name: form.elements.name.value.trim(), phone: form.elements.phone.value.trim(), address: form.elements.address.value.trim() }
        })
      });
      cart = [];
      saveCart();
      form.hidden = true;
      status.textContent = `Order ${result.order.id} placed. Total: ${money(result.order.total)}.`;
    } catch (error) {
      status.textContent = error.message;
      submit.disabled = false;
    }
  });
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-add-to-cart]');
  if (!button) return;
  const quantityInput = document.querySelector('[data-product-detail] .quantity-input');
  const quantity = quantityInput ? Math.min(99, Math.max(1, Number(quantityInput.value) || 1)) : 1;
  addToCart(button.dataset.addToCart, quantity);
  const priorText = button.textContent;
  button.textContent = 'Added to Cart';
  window.setTimeout(() => { button.textContent = priorText; }, 1000);
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('[data-sign-out]')) return;
  sessionStorage.removeItem(AUTH_TOKEN_KEY);
  sessionStorage.removeItem(AUTH_USER_KEY);
  location.href = 'index.html';
});

document.addEventListener('DOMContentLoaded', async () => {
  renderCartCount();
  renderAccountLink();
  const needsCatalog = document.querySelector('[data-product-grid], [data-cart-items], [data-checkout-form]');
  await Promise.all([needsCatalog ? loadCatalog() : Promise.resolve(), loadProductDetail()]);
  await setupCheckout();
});

window.shopApiRequest = apiRequest;
