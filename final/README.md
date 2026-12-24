# FA26 BCS B Lab Final — Minimalist Shop

**Name:** Muhammad Ammar Khalid  
**Registration number:** FA24-BCS-137

## Personal numbers

- **N:** 37 (last two digits of FA24-BCS-137)
- **P:** 10 products, calculated as `(37 mod 5) + 8`
- **S:** 5 products per page, calculated as `(37 mod 4) + 4`
- **L:** 3, calculated as `(37 mod 6) + 2`; products with stock 1 or 2 show **Low stock**

## Run the project

Requirements: Node.js 20 or newer and a running MongoDB server.

1. From this folder, copy `.env.example` to `.env`.
2. Set `MONGO_URI`, `ADMIN_PASSWORD`, and a long random `SESSION_SECRET` in `.env`. `PORT` is optional and defaults to `3000`.
3. Install dependencies and seed the database:

   ```sh
   npm install
   npm run seed
   ```

4. Start the application:

   ```sh
   npm start
   ```

5. Open <http://127.0.0.1:3000/>. The admin login is at <http://127.0.0.1:3000/admin/login>.

`npm run seed` clears the existing product records before inserting exactly 10 products, so it can be run repeatedly without duplicates.

## Routes

- `GET /` — search by product name and filter, sort, and paginate the MongoDB catalogue.
- `GET /products/:id` — show a product from MongoDB or a styled 404 page.
- `GET /admin/login` — show the admin login form.
- `POST /admin/login` — compare the password with `ADMIN_PASSWORD` and create an admin session.
- `GET /admin/products` — list all products for the signed-in admin.
- `GET /admin/products/new` — show the new-product form.
- `POST /admin/products` — validate and create a product.
- `GET /admin/products/:id/edit` — show the edit form for an existing product.
- `POST /admin/products/:id` — validate and update a product with Mongoose validators enabled.
- `POST /admin/products/:id/delete` — delete an existing product.
- `POST /admin/logout` — destroy the admin session and clear its cookie.
- `GET *` — show the branded 404 page for an unknown URL.

## Files in this submission

- `.env.example`, `.gitignore`, `README.md`, `package.json`, `package-lock.json`
- `app.js`, `config/db.js`, `config/exam.js`
- `middleware/requireAdmin.js`
- `models/Product.js`, `seed.js`, `seeds/products.js`
- `routes/admin.js`, `routes/store.js`
- `views/index.ejs`, `views/product.ejs`, `views/not-found.ejs`, `views/server-error.ejs`
- `views/partials/header.ejs`, `views/partials/footer.ejs`
- `views/admin/login.ejs`, `views/admin/products.ejs`, `views/admin/product-form.ejs`
- `public/styles.css`
- `public/assets/fonts/proxima-nova-bold.woff2`, `public/assets/fonts/proxima-nova-regular.woff2`
- `public/assets/images/alpha-arbutin-serum.png`, `public/assets/images/hero-desktop.png`, `public/assets/images/hero-mobile.png`, `public/assets/images/marula-moisturizer.png`, `public/assets/images/minimalist-logo.png`, `public/assets/images/niacinamide-serum.png`, `public/assets/images/salicylic-cleanser-large.jpg`, `public/assets/images/salicylic-cleanser.jpg`, `public/assets/images/salicylic-serum.png`, `public/assets/images/spf50-sunscreen.jpg`, `public/assets/images/vitamin-b5-moisturizer.png`, `public/assets/images/vitamin-c-serum.png`
- `public/assets/vendor/bootstrap/LICENSE`, `public/assets/vendor/bootstrap/bootstrap.min.css`
- `output/screenshots/task1-ejs-storefront.png`
- `output/screenshots/task2-mongodb-shell-output.png`
- `output/screenshots/task3-empty-collection.png`, `output/screenshots/task3-mongodb-catalogue.png`, `output/screenshots/task3-product-detail.png`, `output/screenshots/task3-product-404.png`, `output/screenshots/task3-url-404.png`
- `output/screenshots/task4-category-low-stock.png`, `output/screenshots/task4-search-results.png`, `output/screenshots/task4-pagination.png`
- `output/screenshots/task5-admin-login.png`, `output/screenshots/task5-admin-protection.png`
- `output/screenshots/task6-admin-xss.png`, `output/screenshots/task6-validation-errors.png`
- `FA24-BCS-137-final.pdf` — exam submission report

## AI tools used

- Codex
