const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { requireAdmin } = require('../middleware/requireAdmin');

const router = express.Router();

router.get('/login', (req, res) => {
  if (req.session.isAdmin) return res.redirect('/admin/products');
  return res.render('admin/login', { title: 'Admin login | Minimalist', loginError: '' });
});

router.post('/login', (req, res, next) => {
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).render('admin/login', {
      title: 'Admin login | Minimalist', loginError: 'The password is incorrect.'
    });
  }

  req.session.regenerate((error) => {
    if (error) return next(error);
    req.session.isAdmin = true;
    req.flash('success', 'Welcome, admin.');
    req.session.save((saveError) => {
      if (saveError) return next(saveError);
      return res.redirect('/admin/products');
    });
  });
});

router.use(requireAdmin);

router.post('/logout', (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie('connect.sid', { httpOnly: true, sameSite: 'lax' });
    return res.redirect('/');
  });
});

router.get('/products', async (_req, res, next) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    return res.render('admin/products', { title: 'Product management | Minimalist', products });
  } catch (error) {
    return next(error);
  }
});

function formValues(body = {}) {
  const value = (key) => typeof body[key] === 'string' ? body[key] : '';
  return {
    name: value('name'), price: value('price'), category: value('category'),
    image: value('image'), description: value('description'), stock: value('stock')
  };
}

function productInput(body = {}) {
  const values = formValues(body);
  return { ...values, stock: values.stock === '' ? 10 : values.stock };
}

function validationMessages(error) {
  if (error && error.name === 'ValidationError') {
    return Object.values(error.errors).map((item) => item.message);
  }
  if (error && error.name === 'CastError') return [error.message];
  return ['The product could not be saved. Check each field and try again.'];
}

function isValidationFailure(error) {
  return error && (error.name === 'ValidationError' || error.name === 'CastError');
}

function renderProductForm(res, { status = 200, heading, formAction, values, messages = [] }) {
  return res.status(status).render('admin/product-form', {
    title: `${heading} | Minimalist`, heading, formAction, values,
    categories: Product.categories, validationMessages: messages
  });
}

function renderNotFound(res) {
  return res.status(404).render('not-found', {
    title: 'Product not found | Minimalist', message: 'Product not found', description: 'The product you requested is not available.'
  });
}

router.get('/products/new', (_req, res) => {
  return renderProductForm(res, {
    heading: 'Add product', formAction: '/admin/products',
    values: { name: '', price: '', category: '', image: '', description: '', stock: '10' }
  });
});

router.post('/products', async (req, res, next) => {
  try {
    await Product.create(productInput(req.body));
    req.flash('success', 'Product created');
    return res.redirect('/admin/products');
  } catch (error) {
    if (error.name === 'ValidationError') {
      return renderProductForm(res, {
        status: 422, heading: 'Add product', formAction: '/admin/products',
        values: formValues(req.body), messages: validationMessages(error)
      });
    }
    return next(error);
  }
});

router.get('/products/:id/edit', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return renderNotFound(res);
    const product = await Product.findById(req.params.id);
    if (!product) return renderNotFound(res);
    return renderProductForm(res, {
      heading: 'Edit product', formAction: `/admin/products/${product._id}`,
      values: {
        name: product.name, price: String(product.price), category: product.category,
        image: product.image, description: product.description, stock: String(product.stock)
      }
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/products/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return renderNotFound(res);
    const input = productInput(req.body);
    await new Product(input).validate();
    const product = await Product.findByIdAndUpdate(req.params.id, input, {
      returnDocument: 'after',
      runValidators: true
    });
    if (!product) return renderNotFound(res);
    req.flash('success', 'Product updated');
    return res.redirect('/admin/products');
  } catch (error) {
    if (isValidationFailure(error)) {
      return renderProductForm(res, {
        status: 422, heading: 'Edit product', formAction: `/admin/products/${req.params.id}`,
        values: formValues(req.body), messages: validationMessages(error)
      });
    }
    return next(error);
  }
});

router.post('/products/:id/delete', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return renderNotFound(res);
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return renderNotFound(res);
    req.flash('success', 'Product deleted');
    return res.redirect('/admin/products');
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
