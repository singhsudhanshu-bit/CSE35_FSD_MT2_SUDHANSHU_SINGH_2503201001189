# ShopEase — React + Express shopping cart

## Requirements
- Node.js 18+ (Node 20 LTS recommended)
- npm

## 1. Install
Open a terminal in this project root:

```bash
npm install
npm run install:all
```

## 2. Run both applications
```bash
npm run dev
```
- React/Vite: http://localhost:5173
- Express API: http://localhost:5000

You can also run them in separate terminals:
```bash
cd server
npm install
npm run dev
```
```bash
cd client
npm install
npm run dev
```

## API routes
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/products` | List products |
| GET | `/products/:id` | One product |
| GET | `/products/search?q=phone` | Search products |
| POST | `/cart` | Add `{ "productId": 1, "quantity": 1 }` |
| GET | `/cart` | Get cart |
| PUT | `/cart/:id` | Update `{ "quantity": 2 }` |
| DELETE | `/cart/:id` | Remove one product |
| DELETE | `/cart` | Clear cart |
| GET | `/cart/summary` | Item count and subtotal |

## Architecture
The React app calls only the Express API at `http://localhost:5000`. Express fetches product data from DummyJSON. The cart is held in server memory for this learning demo, so it resets when the server restarts. For a real deployment, replace the in-memory array with MongoDB or another persistent database.

Prices from DummyJSON are displayed in USD. Checkout is a demo button and does not process payments.

## Test a route
Open `http://localhost:5000/products` in your browser. You should see JSON returned by Express (which fetched the data from DummyJSON).
## Frontend Preview
![ShopEase Frontend Screenshot](./screenshots/frontend.png)
