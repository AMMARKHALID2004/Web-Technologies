const path = require('path');
require('dotenv').config();
const express = require('express');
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
  res.locals.lowStockLimit = 3;
  next();
});
app.use('/', storeRoutes);

app.listen(port, () => {
  console.log(`Minimalist shop listening on port ${port}`);
});
