const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { PAGE_SIZE } = require('../config/exam');

const router = express.Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function pageHref(page, { q, category, sort }) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (category) params.set('category', category);
  params.set('sort', sort);
  params.set('page', String(page));
  return `/?${params.toString()}#catalogue`;
}

router.get('/', async (req, res, next) => {
  try {
    const categories = (await Product.distinct('category')).sort((left, right) => left.localeCompare(right));
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const requestedCategory = typeof req.query.category === 'string' ? req.query.category : '';
    const category = categories.includes(requestedCategory) ? requestedCategory : '';
    const requestedSort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';
    const sort = ['price_asc', 'price_desc', 'newest'].includes(requestedSort) ? requestedSort : 'newest';
    const sortBy = sort === 'price_asc' ? { price: 1, _id: 1 }
      : sort === 'price_desc' ? { price: -1, _id: 1 }
        : { createdAt: -1, _id: -1 };

    const filter = {};
    if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
    if (category) filter.category = category;

    const totalCount = await Product.countDocuments(filter);
    const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
    const requestedPage = Number(req.query.page);
    const page = Number.isInteger(requestedPage) && requestedPage > 0
      ? Math.min(requestedPage, pageCount)
      : 1;
    const products = await Product.find(filter).sort(sortBy).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE);
    const filters = { q, category, sort };
    const pages = Array.from({ length: pageCount }, (_item, index) => ({
      number: index + 1,
      href: pageHref(index + 1, filters)
    }));

    res.render('index', {
      title: 'Minimalist — Honest, Authentic & Affordable Beauty', products, categories, q, category, sort,
      page, pageCount, totalCount, shownCount: products.length, pages,
      previousHref: page > 1 ? pageHref(page - 1, filters) : null,
      nextHref: page < pageCount ? pageHref(page + 1, filters) : null
    });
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
