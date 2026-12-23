import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 5000;
const DUMMYJSON_URL = "https://dummyjson.com";

app.use(cors({ origin: ["http://localhost:5173", "http://127.0.0.1:5173"] }));
app.use(express.json());

// Demo cart: stored in server memory. It resets whenever the server restarts.
let cart = [];

async function getProductsFromSource(path = "/products") {
  const response = await fetch(`${DUMMYJSON_URL}${path}`);
  if (!response.ok) throw new Error("Product source request failed");
  return response.json();
}

// Keep /products/search before /products/:id so Express doesn't treat "search" as an ID.
app.get("/products/search", async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();
    if (!q) return res.status(400).json({ message: "Please provide a search query in q." });
    const data = await getProductsFromSource(`/products/search?q=${encodeURIComponent(q)}`);
    res.json(data);
  } catch (error) {
    res.status(502).json({ message: error.message });
  }
});

app.get("/products", async (_req, res) => {
  try {
    const data = await getProductsFromSource("/products?limit=0");
    res.json(data);
  } catch (error) {
    res.status(502).json({ message: error.message });
  }
});

app.get("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Product ID must be a positive integer." });
    }
    const response = await fetch(`${DUMMYJSON_URL}/products/${id}`);
    if (response.status === 404) return res.status(404).json({ message: "Product not found." });
    if (!response.ok) throw new Error("Product source request failed");
    res.json(await response.json());
  } catch (error) {
    res.status(502).json({ message: error.message });
  }
});

// POST /cart body: { "productId": 1, "quantity": 1 }
app.post("/cart", async (req, res) => {
  try {
    const productId = Number(req.body.productId);
    const quantity = Number(req.body.quantity ?? 1);
    if (!Number.isInteger(productId) || productId < 1 ||
        !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "productId and quantity must be positive integers." });
    }

    const response = await fetch(`${DUMMYJSON_URL}/products/${productId}`);
    if (response.status === 404) return res.status(404).json({ message: "Product not found." });
    if (!response.ok) throw new Error("Product source request failed");
    const product = await response.json();

    const existing = cart.find(item => item.id === productId);
    if (existing) existing.quantity += quantity;
    else cart.push({ ...product, quantity });

    res.status(201).json({ message: "Item added to cart.", item: cart.find(item => item.id === productId), cart });
  } catch (error) {
    res.status(502).json({ message: error.message });
  }
});

app.get("/cart", (_req, res) => {
  res.json({ items: cart });
});

// Update quantity: PUT /cart/:id body: { "quantity": 3 }
app.put("/cart/:id", (req, res) => {
  const id = Number(req.params.id);
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ message: "Product ID must be a positive integer." });
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    return res.status(400).json({ message: "Quantity must be a positive integer." });
  }
  const item = cart.find(product => product.id === id);
  if (!item) return res.status(404).json({ message: "Cart item not found." });
  item.quantity = quantity;
  res.json({ message: "Cart quantity updated.", item, cart });
});

app.delete("/cart/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ message: "Product ID must be a positive integer." });
  }
  const oldLength = cart.length;
  cart = cart.filter(item => item.id !== id);
  if (cart.length === oldLength) return res.status(404).json({ message: "Cart item not found." });
  res.json({ message: "Item removed.", cart });
});

app.delete("/cart", (_req, res) => {
  cart = [];
  res.json({ message: "Cart cleared.", cart });
});

app.get("/cart/summary", (_req, res) => {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  res.json({
    totalItems,
    subtotal: Number(subtotal.toFixed(2)),
    // DummyJSON product prices are in USD; this is a demo total without tax/shipping.
    currency: "USD"
  });
});

app.listen(PORT, () => console.log(`API server running at http://localhost:${PORT}`));