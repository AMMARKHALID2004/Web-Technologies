const express = require('express');

const router = express.Router();
const products = [
  {
    sku: 'MIN-001', name: 'Salicylic Acid + LHA 2% Cleanser',
    description: 'A gentle daily cleanser for acne-prone and oily skin.',
    size: '100ml', price: 269, originalPrice: 299,
    image: 'assets/images/salicylic-cleanser.jpg'
  },
  {
    sku: 'MIN-002', name: 'SPF 50 Sunscreen',
    description: 'Lightweight daily sun protection for broad-spectrum coverage.',
    size: '50g', price: 359, originalPrice: 399,
    image: 'assets/images/spf50-sunscreen.jpg'
  },
  {
    sku: 'MIN-003', name: 'Vitamin B5 10% Moisturizer',
    description: 'Comfortable hydration to support a healthy skin barrier.',
    size: '50g', price: 314, originalPrice: 349,
    image: 'assets/images/vitamin-b5-moisturizer.png'
  },
  {
    sku: 'MIN-004', name: 'Niacinamide 10% Face Serum',
    description: 'A lightweight serum for blemish-prone skin and uneven tone.',
    size: '30ml', price: 539, originalPrice: 599,
    image: 'assets/images/niacinamide-serum.png'
  },
  {
    sku: 'MIN-005', name: 'Vitamin C 10% Face Serum',
    description: 'A brightening serum for dullness and uneven-looking skin.',
    size: '10ml', price: 285, originalPrice: 299,
    image: 'assets/images/vitamin-c-serum.png'
  }
];

router.get('/', (_req, res) => {
  return res.status(200).json(products);
});

module.exports = router;
