const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const products = await Product.find({ active: true }).sort({ sku: 1 }).lean();
    res.status(200).json({ products });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Product id is not valid.' });
    }
    const product = await Product.findOne({ _id: req.params.id, active: true }).lean();
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    return res.status(200).json({ product });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
