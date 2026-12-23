// The browser calls ONLY our Express API. It never calls DummyJSON directly.
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}

export const api = {
  getProducts: () => request("/products"),
  getProduct: id => request(`/products/${id}`),
  searchProducts: q => request(`/products/search?q=${encodeURIComponent(q)}`),
  getCart: () => request("/cart"),
  addToCart: (productId, quantity = 1) =>
    request("/cart", { method: "POST", body: JSON.stringify({ productId, quantity }) }),
  updateQuantity: (id, quantity) =>
    request(`/cart/${id}`, { method: "PUT", body: JSON.stringify({ quantity }) }),
  removeFromCart: id => request(`/cart/${id}`, { method: "DELETE" }),
  clearCart: () => request("/cart", { method: "DELETE" }),
  getSummary: () => request("/cart/summary")
};