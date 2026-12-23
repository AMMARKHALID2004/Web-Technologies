const path = require('path');
const express = require('express');
const productsRoute = require('./routes/products');

const app = express();
const port = Number(process.env.PORT) || 3001;
const clientPath = path.resolve(__dirname, '../client');

app.disable('x-powered-by');
app.set('json spaces', 2);
app.use('/api/products', productsRoute);
app.use(express.static(clientPath, { extensions: ['html'] }));
app.use((error, _req, res, _next) => {
  console.error(error);
  return res.status(500).json({ error: 'Could not load products.' });
});

function start() {
  app.listen(port, '127.0.0.1', () => {
    console.info(`Lab 4 shop ready at http://127.0.0.1:${port}`);
  });
}

if (require.main === module) {
  start();
}

module.exports = { app, start };
