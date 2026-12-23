const products = [
  'Niacinamide 10% Serum',
  'Vitamin C 10% Serum',
  'SPF 50 Sunscreen',
  'Salicylic Acid Cleanser',
  'Ceramide Moisturizer',
  'Retinol 0.3% Serum',
  'Hyaluronic Acid 2% Serum',
  'Oat Extract Toner',
  'Peptide Eye Cream',
  'Barrier Repair Cream'
];

const searchInput = document.querySelector('#productSearch');
const productList = document.querySelector('#productList');
const resultCount = document.querySelector('#resultCount');

function renderProducts(query = '') {
  const term = query.toLowerCase();
  const matches = products.filter((product) => product.toLowerCase().includes(term));
  productList.replaceChildren();

  if (matches.length === 0) {
    const emptyState = document.createElement('li');
    emptyState.className = 'empty-state';
    emptyState.textContent = 'No matching products. Try another search.';
    productList.append(emptyState);
  } else {
    matches.forEach((product) => {
      const item = document.createElement('li');
      item.textContent = product;
      productList.append(item);
    });
  }

  resultCount.textContent = `Showing ${matches.length} of ${products.length} products`;
}

searchInput.addEventListener('input', (event) => renderProducts(event.currentTarget.value));
renderProducts();
