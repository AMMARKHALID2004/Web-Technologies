# Assignment 4 — A Real Backend

**Reference site:** same reference site as Assignment 2 — Minimalist (<https://beminimalist.co/>).

This is the browser-based storefront from Assignment 3 connected to a real Node.js/Express API and MongoDB database. It includes account registration, login, JWT authentication, and authenticated order placement. No mobile app is included.

## Project structure

```text
assignment-4/
├── client/                 Static shop pages, CSS, assets, and browser JavaScript
├── server/
│   ├── config/             MongoDB connection
│   ├── middleware/         Request logger and JWT authentication
│   ├── models/             Product, User, and Order schemas
│   ├── routes/             Product, authentication, and order endpoints
│   ├── scripts/seed.js     Seed product documents in MongoDB
│   └── server.js           Express application entry point
└── output/
    ├── pdf/completion.pdf
    └── screenshots/        Browser evidence
```

## Run locally

Requirements: Node.js 20 or newer and MongoDB 7 or newer. The server expects a local MongoDB instance at `127.0.0.1:27017` by default.

1. In one terminal, from `assignment-4/server`, start MongoDB with a local data directory:

   ```sh
   mkdir -p data
   mongod --dbpath ./data --bind_ip 127.0.0.1 --port 27017
   ```

2. In a second terminal, from `assignment-4/server`, install packages and configure the secret:

   ```sh
   npm install
   cp .env.example .env
   ```

   Replace `JWT_SECRET` in `.env` with a private random value. One way to create one is:

   ```sh
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

3. Seed the database and start the shop:

   ```sh
   npm run seed
   npm start
   ```

4. Open <http://127.0.0.1:3000/>. The developer API request page is at <http://127.0.0.1:3000/api-demo.html>.

## API routes

| Method and route | Success | Behavior |
| --- | --- | --- |
| `GET /api/products` | `200` | Lists active products from MongoDB. |
| `GET /api/products/:id` | `200` | Gets one product; malformed IDs return `400`, missing products return `404`. |
| `POST /api/auth/register` | `201` | Creates an account and returns a signed JWT; invalid fields return `400`, duplicate email returns `409`. |
| `POST /api/auth/login` | `200` | Verifies the bcrypt password hash and returns a signed JWT; invalid credentials return `401`. |
| `GET /api/auth/me` | `200` | Returns the current user and requires a Bearer token. |
| `POST /api/orders` | `201` | Creates an order for the authenticated user; requires a Bearer token and validates cart quantities and delivery details. |

The server hashes passwords with bcrypt before storing them. The order route recalculates prices and totals from MongoDB rather than trusting prices sent by the browser. A request-logging middleware records method, route, status, and duration. Auth routes have a rate limit and common security headers are enabled.

Order request example:

```json
{
  "items": [{ "productId": "MONGODB_PRODUCT_ID", "quantity": 2 }],
  "shipping": {
    "name": "Test Customer",
    "phone": "0300-0000000",
    "address": "123 Test Street, Sample City"
  }
}
```

Pass the login or registration token as `Authorization: Bearer <token>`. The assignment stores orders in MongoDB but does not process payments.

## Completion evidence

`output/pdf/completion.pdf` includes the implementation summary and screenshots of product API data, the storefront, the cart, login/register pages, and the order flow. The API request page displays an actual `GET /api/products` response from the running backend.
