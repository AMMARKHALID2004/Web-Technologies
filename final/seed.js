require('dotenv').config();
const mongoose = require('mongoose');
const { connectDatabase } = require('./config/db');
const Product = require('./models/Product');
const products = require('./seeds/products');

async function seed() {
  try {
    await connectDatabase();
    await Product.deleteMany({});
    const inserted = await Product.insertMany(products);
    console.log(`Seeded ${inserted.length} products.`);
  } catch (error) {
    console.error(`Could not seed products: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
