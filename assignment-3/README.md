# Assignment 3 — Making It Interactive

**Reference site:** same reference site as Assignment 2 — Minimalist (<https://beminimalist.co/>).

## What works

- Products load from `products.json` with the Fetch API and render into the storefront.
- Add to Cart updates the header count and stores the active cart in session storage so it survives page navigation.
- `cart.html` renders cart rows from the data, supports quantity changes and removal, and calculates the subtotal with `map`, `filter`, and `reduce`.
- `checkout.html` validates name, email, phone (`03XX-XXXXXXX`), and address. Invalid fields show inline messages and stop submission.
- This assignment is a browser-based site; it does not include a mobile app or process payment.

## Run locally

Fetch requires the pages to be served over HTTP. From this folder, run:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000/> in a browser.

## Evidence

`output/pdf/completion.pdf` contains the completion summary, a real browser screenshot of the cart, and the result of the browser console check. `output/screenshots/console-check.txt` records the actual browser check: zero page errors, console errors, or failed requests; invalid checkout was blocked and valid input passed.
