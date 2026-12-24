const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    res.render('index', { title: 'Minimalist — Honest, Authentic & Affordable Beauty', products });
  } catch (error) {
    next(error);
  }
});

router.get('/products/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).render('not-found', {
      title: 'Product not found | Minimalist', message: 'Product not found', description: 'The product you requested is not available.'
    });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).render('not-found', {
      title: 'Product not found | Minimalist', message: 'Product not found', description: 'The product you requested is not available.'
    });
    return res.render('product', { title: `${product.name} | Minimalist`, product });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
