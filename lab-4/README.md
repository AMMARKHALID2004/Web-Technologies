# Lab 4 - Fetch a Product API

Reference site: the same Minimalist skincare shop used in the earlier assignments. This is a separate, pre-Assignment-4 lab folder. Its one API route returns a hardcoded JSON array so the exercise focuses on Express and Fetch.

## Run locally

Requirements: Node.js 20 or newer. MongoDB is not required for this lab.

From `lab-4/server`:

```sh
npm install
npm start
```

Open <http://127.0.0.1:3001/>. The sole API route is <http://127.0.0.1:3001/api/products>.

`GET /api/products` returns five hardcoded Minimalist product objects as a JSON array with HTTP `200`. The one HTML page fetches that endpoint and renders the products. The raw JSON response is also available in the browser at `/api/products`. The PDF and screenshots are under `output/`.
