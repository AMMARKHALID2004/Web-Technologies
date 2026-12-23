require('dotenv').config();
const { connectDatabase } = require('../config/db');
const Product = require('../models/Product');
const products = require('../seeds/products');

async function seed() {
  await connectDatabase();
  for (const product of products) {
    await Product.updateOne({ sku: product.sku }, { $set: product }, { upsert: true, runValidators: true });
  }
  console.info(`Seeded ${products.length} products into MongoDB.`);
  process.exitCode = 0;
  const mongoose = require('mongoose');
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
  try { await require('mongoose').disconnect(); } catch {}
});
