const express = require('express');

const router = express.Router();

router.get('/', (_req, res) => {
  res.render('index', { title: 'Minimalist — Honest, Authentic & Affordable Beauty', products: [] });
});

router.get('/products/:id', (_req, res) => {
  res.status(404).render('product', { title: 'Product not found | Minimalist', product: null });
});

module.exports = router;
