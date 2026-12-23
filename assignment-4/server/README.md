# Assignment 4 API server

This is the Node.js/Express backend. It expects MongoDB 7 or newer, running locally at `127.0.0.1:27017` by default. Set `MONGODB_URI` in `.env` to use a different MongoDB database.

From this folder:

```sh
npm install
cp .env.example .env
```

Set a private random `JWT_SECRET` in `.env`, then seed the shop products and start the API:

```sh
npm run seed
npm start
```

The Express server serves the browser storefront and API on `http://127.0.0.1:3000`.
