const productGrid = document.querySelector('#productGrid');
const apiStatus = document.querySelector('#apiStatus');

function makeProductCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card';

  const image = document.createElement('img');
  image.className = 'product-image';
  image.src = product.image;
  image.alt = product.name;
  image.loading = 'lazy';

  const details = document.createElement('div');
  details.className = 'product-details';
  const name = document.createElement('h2');
  name.textContent = product.name;
  const description = document.createElement('p');
  description.className = 'product-description';
  description.textContent = product.description;
  const size = document.createElement('p');
  size.className = 'product-size';
  size.textContent = product.size;
  const price = document.createElement('p');
  price.className = 'product-price';
  price.append(document.createTextNode(`₹ ${new Intl.NumberFormat('en-IN').format(product.price)} `));
  const originalPrice = document.createElement('s');
  originalPrice.textContent = `₹ ${new Intl.NumberFormat('en-IN').format(product.originalPrice)}`;
  price.append(originalPrice);

  details.append(name, description, size, price);
  card.append(image, details);
  return card;
}

async function loadProducts() {
  try {
    const response = await fetch('/api/products', { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`The API returned HTTP ${response.status}.`);
    const products = await response.json();
    if (!Array.isArray(products)) throw new Error('The API response was not a product array.');

    productGrid.replaceChildren(...products.map(makeProductCard));
    apiStatus.textContent = `${response.status} ${response.statusText} - ${products.length} products loaded.`;
    apiStatus.dataset.state = 'success';
  } catch (error) {
    apiStatus.textContent = error.message || 'Could not load products. Start the API server and try again.';
    apiStatus.dataset.state = 'error';
  }
}

loadProducts();
