require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { connectDatabase } = require('./config/db');
const { requestLogger } = require('./middleware/requestLogger');
const productRoutes = require('./routes/products');
const authRoutes = require('./routes/auth');
const orderRoutes = require('./routes/orders');

const app = express();
const port = Number(process.env.PORT) || 3000;
const clientPath = path.resolve(__dirname, '../client');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to at least 32 characters. Copy .env.example and set a private value.');
}

app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '32kb' }));
app.use(requestLogger);
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false }));
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.get('/api/health', (_req, res) => res.status(200).json({ status: 'ok' }));
app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));
app.use(express.static(clientPath, { extensions: ['html'] }));
app.use((_req, res) => res.status(404).send('Page not found.'));
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Request body must contain valid JSON.' });
  return res.status(500).json({ error: 'The server could not complete this request.' });
});

async function start() {
  await connectDatabase();
  app.listen(port, '127.0.0.1', () => console.info(`Assignment 4 shop listening at http://127.0.0.1:${port}`));
}

if (require.main === module) {
  start().catch((error) => {
    console.error(`Could not start Assignment 4 server: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { app, start };
