const express = require('express');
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

router.get('/products', (_req, res) => {
  res.render('admin/products', { title: 'Product management | Minimalist', products: [] });
});

module.exports = router;
