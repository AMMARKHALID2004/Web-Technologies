const CART_KEY = "minimalist-assignment-3-cart";
let cart = readCart();
let products = [];

function readCart() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter((item) => item && Number.isInteger(item.id) && Number.isInteger(item.quantity) && item.quantity > 0) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCartCount();
}

function money(amount) {
  return `₹ ${new Intl.NumberFormat("en-IN").format(amount)}`;
}

function renderCartCount() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  document.querySelectorAll(".cart-count").forEach((badge) => {
    badge.textContent = String(count);
    const link = badge.closest("a");
    if (link) link.setAttribute("aria-label", `Shopping cart, ${count} ${count === 1 ? "item" : "items"}`);
  });
}

function addToCart(id, quantity = 1) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  const current = cart.find((item) => item.id === id);
  if (current) current.quantity += quantity;
  else cart.push({ id, quantity });
  saveCart();
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderProducts(items) {
  const grid = document.querySelector("[data-product-grid]");
  if (!grid) return;
  grid.replaceChildren();
  items.forEach((product) => {
    const col = element("div", "col");
    const card = element("article", "card product-card h-100");
    const link = element("a", "product-image-link");
    link.href = `product.html?id=${product.id}`;
    const image = element("img", "card-img-top product-image");
    image.src = product.image;
    image.alt = product.name;
    image.loading = "lazy";
    link.append(image, element("span", "product-badge", product.badge || "Best Seller"));
    const info = element("div", "card-body product-info");
    const title = element("h3", "product-name");
    const titleLink = element("a", "", product.name);
    titleLink.href = link.href;
    title.append(titleLink);
    info.append(title, element("p", "product-concern", product.description), element("p", "product-size", product.size));
    const price = element("p", "product-price");
    price.append(document.createTextNode(money(product.price) + " "));
    const oldPrice = element("s", "", money(product.originalPrice));
    price.append(oldPrice);
    const button = element("button", "btn btn-dark add-to-cart", "Add to Cart");
    button.type = "button";
    button.dataset.addToCart = String(product.id);
    button.setAttribute("aria-label", `Add ${product.name} to cart`);
    info.append(price, button);
    card.append(link, info);
    col.append(card);
    grid.append(col);
  });
}

async function loadProducts() {
  try {
    const response = await fetch("products.json");
    if (!response.ok) throw new Error(`Product request failed (${response.status})`);
    products = await response.json();
    renderProducts(products);
    renderProductDetail();
    renderCartPage();
  } catch (error) {
    const grid = document.querySelector("[data-product-grid]");
    if (grid) grid.replaceChildren(element("p", "catalogue-status", "Products could not be loaded. Please refresh the page."));
    console.error("Unable to load products:", error);
  }
}

function renderProductDetail() {
  const detail = document.querySelector("[data-product-detail]");
  if (!detail) return;
  const id = Number(new URLSearchParams(location.search).get("id") || detail.dataset.productDetail);
  const product = products.find((item) => item.id === id) || products[0];
  if (!product) return;
  detail.dataset.productDetail = String(product.id);
  const title = detail.querySelector(".detail-title");
  const image = detail.querySelector(".detail-image");
  const description = detail.querySelector(".detail-description");
  const size = detail.querySelector(".size-option");
  const price = detail.querySelector(".detail-price");
  const figureCaption = detail.querySelector("figcaption");
  if (title) title.textContent = product.name;
  const breadcrumbCurrent = detail.querySelector(".breadcrumb .active");
  if (breadcrumbCurrent) breadcrumbCurrent.textContent = product.name;
  if (image) {
    image.removeAttribute("srcset");
    image.src = product.image;
    image.alt = product.name;
  }
  const subtitle = detail.querySelector(".detail-subtitle");
  const benefits = detail.querySelector(".detail-benefits");
  const accordions = detail.querySelector(".detail-accordions");
  if (subtitle && product.id !== 1) subtitle.textContent = "A best-selling skincare essential for your daily routine.";
  if (benefits) benefits.hidden = product.id !== 1;
  if (accordions) accordions.hidden = product.id !== 1;
  if (description) description.textContent = product.description;
  if (size) size.textContent = product.size;
  if (figureCaption) figureCaption.textContent = `${product.name} — ${product.size}`;
  if (price) {
    price.replaceChildren(document.createTextNode(`${money(product.price)} `));
    const oldPrice = element("s", "", money(product.originalPrice));
    price.append(oldPrice, document.createTextNode(" 10% Off"));
  }
  const button = detail.querySelector("[data-add-to-cart]");
  if (button) {
    button.dataset.addToCart = String(product.id);
    button.setAttribute("aria-label", `Add ${product.name} to cart`);
  }
}

function renderCartPage() {
  const itemsRoot = document.querySelector("[data-cart-items]");
  const template = document.querySelector("#cart-item-template");
  const fragment = document.createDocumentFragment();
  const populated = cart.map((entry) => ({ ...entry, product: products.find((item) => item.id === entry.id) })).filter((entry) => entry.product);
  populated.forEach(({ id, quantity, product }) => {
    if (!itemsRoot || !template) return;
    const item = template.content.firstElementChild.cloneNode(true);
    const image = item.querySelector(".cart-item-image");
    image.src = product.image;
    image.alt = product.name;
    item.querySelector(".cart-item-name").textContent = product.name;
    item.querySelector(".cart-item-size").textContent = product.size;
    item.querySelector(".cart-item-price").textContent = `${money(product.price)} each`;
    item.querySelector(".cart-line-total").textContent = money(product.price * quantity);
    const input = item.querySelector(".cart-quantity");
    input.value = String(quantity);
    input.setAttribute("aria-label", `Quantity for ${product.name}`);
    input.addEventListener("change", () => {
      const next = Number(input.value);
      if (!Number.isInteger(next) || next < 1) {
        input.value = String(quantity);
        return;
      }
      cart = cart.map((row) => row.id === id ? { ...row, quantity: next } : row);
      saveCart();
      renderCartPage();
    });
    item.querySelector(".remove-item").addEventListener("click", () => {
      cart = cart.filter((row) => row.id !== id);
      saveCart();
      renderCartPage();
    });
    fragment.append(item);
  });
  if (itemsRoot) itemsRoot.replaceChildren(fragment);
  const total = populated.reduce((sum, { quantity, product }) => sum + product.price * quantity, 0);
  document.querySelectorAll("[data-cart-total]").forEach((node) => { node.textContent = money(total); });
  const status = document.querySelector("[data-cart-status]");
  if (status) {
    const count = populated.reduce((total, item) => total + item.quantity, 0);
    status.textContent = populated.length ? `${count} ${count === 1 ? "item" : "items"} in your cart` : "Your cart is empty. Add a product to get started.";
  }
  const checkoutLink = document.querySelector(".checkout-link");
  if (checkoutLink) checkoutLink.setAttribute("aria-disabled", populated.length ? "false" : "true");
}

function setupCheckout() {
  const form = document.querySelector("[data-checkout-form]");
  if (!form) return;
  const rules = {
    name: { regex: /^\s*[A-Za-z][A-Za-z .'-]{1,58}[A-Za-z.]\s*$/, message: "Enter your full name (at least 3 characters)." },
    email: { regex: /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i, message: "Enter a valid email address, for example name@example.com." },
    phone: { regex: /^03\d{2}-\d{7}$/, message: "Use the format 03XX-XXXXXXX." },
    address: { regex: /^[\s\S]{8,}$/, message: "Enter a delivery address (at least 8 characters)." }
  };
  const validate = (input) => {
    const rule = rules[input.name];
    const valid = Boolean(rule && rule.regex.test(input.value.trim()));
    input.classList.toggle("is-invalid", !valid);
    input.setAttribute("aria-invalid", String(!valid));
    const message = input.closest(".form-field")?.querySelector(".field-message");
    if (message) message.textContent = valid ? "" : rule.message;
    return valid;
  };
  Object.keys(rules).forEach((name) => {
    const input = form.elements.namedItem(name);
    input.addEventListener("input", () => { if (input.classList.contains("is-invalid")) validate(input); });
    input.addEventListener("blur", () => validate(input));
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const valid = Object.keys(rules).map((name) => validate(form.elements.namedItem(name))).every(Boolean);
    const message = document.querySelector("[data-checkout-message]");
    if (!valid) {
      message.textContent = "Please correct the highlighted fields before placing your order.";
      form.querySelector(".is-invalid")?.focus();
      return;
    }
    message.textContent = "Your details are valid. Checkout is ready, but this assignment does not process payments.";
  });
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add-to-cart]");
  if (!button) return;
  const quantityInput = document.querySelector("[data-product-detail] .quantity-input");
  const quantity = quantityInput ? Math.max(1, Number(quantityInput.value) || 1) : 1;
  addToCart(Number(button.dataset.addToCart), quantity);
  const previous = button.textContent;
  button.textContent = "Added to Cart";
  window.setTimeout(() => { button.textContent = previous; }, 1100);
});

document.addEventListener("DOMContentLoaded", () => {
  renderCartCount();
  setupCheckout();
  loadProducts();
});
