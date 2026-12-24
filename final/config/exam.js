const ROLL_NUMBER = 'FA24-BCS-137';
const N = Number(ROLL_NUMBER.slice(-2));

module.exports = {
  ROLL_NUMBER,
  N,
  PRODUCT_COUNT: (N % 5) + 8,
  PAGE_SIZE: (N % 4) + 4,
  LOW_STOCK_LIMIT: (N % 6) + 2
};
