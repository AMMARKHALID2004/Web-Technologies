const path = require('path');
require('dotenv').config();
const express = require('express');
const { connectDatabase } = require('./config/db');
const { LOW_STOCK_LIMIT } = require('./config/exam');
const storeRoutes = require('./routes/store');

const app = express();
const port = Number(process.env.PORT) || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use((req, res, next) => {
  res.locals.isAdmin = Boolean(req.session && req.session.isAdmin);
  res.locals.isAdminPage = req.path.startsWith('/admin');
  res.locals.lowStockLimit = LOW_STOCK_LIMIT;
  next();
});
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
