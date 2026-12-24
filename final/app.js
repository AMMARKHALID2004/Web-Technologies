const path = require('path');
require('dotenv').config();
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const { connectDatabase } = require('./config/db');
const { LOW_STOCK_LIMIT } = require('./config/exam');
const adminRoutes = require('./routes/admin');
const storeRoutes = require('./routes/store');

const app = express();
const port = Number(process.env.PORT) || 3000;
if (!process.env.SESSION_SECRET || !process.env.ADMIN_PASSWORD) {
  throw new Error('SESSION_SECRET and ADMIN_PASSWORD must be set in .env.');
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 2 * 60 * 60 * 1000
  }
}));
app.use(flash());
app.use(express.static(path.join(__dirname, 'public')));
app.use((req, res, next) => {
  res.locals.isAdmin = Boolean(req.session && req.session.isAdmin);
  res.locals.isAdminPage = req.path.startsWith('/admin');
  res.locals.lowStockLimit = LOW_STOCK_LIMIT;
  res.locals.successMessages = req.flash('success');
  res.locals.errorMessages = req.flash('error');
  next();
});
app.use('/admin', adminRoutes);
app.use('/', storeRoutes);
app.use((_req, res) => {
  res.status(404).render('not-found', {
    title: 'Page not found | Minimalist', message: 'Page not found', description: 'We could not find the page you requested.'
  });
});
app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).render('server-error', { title: 'Something went wrong | Minimalist' });
});

async function start() {
  try {
    await connectDatabase();
    app.listen(port, '127.0.0.1', () => {
      console.log(`Minimalist shop listening on http://127.0.0.1:${port}`);
    });
  } catch (error) {
    console.error(`Could not connect to MongoDB: ${error.message}`);
    process.exitCode = 1;
  }
}

if (require.main === module) start();

module.exports = { app, start };
