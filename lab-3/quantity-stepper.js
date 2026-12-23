const quantityOutput = document.querySelector('#quantity');
const stepperStatus = document.querySelector('#stepperStatus');
let quantity = 1;

function updateQuantity(change) {
  const nextQuantity = Math.max(1, quantity + change);
  const hitMinimum = change < 0 && nextQuantity === 1;
  quantity = nextQuantity;
  quantityOutput.value = String(quantity);
  quantityOutput.textContent = String(quantity);
  stepperStatus.textContent = hitMinimum ? 'Minimum quantity: 1' : `Quantity: ${quantity}`;
}

document.querySelector('#decrease').addEventListener('click', () => updateQuantity(-1));
document.querySelector('#increase').addEventListener('click', () => updateQuantity(1));
