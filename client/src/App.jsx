import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "./api";
import Header from "./components/Header";
import ProductCard from "./components/ProductCard";
import ProductModal from "./components/ProductModal";
import CartPanel from "./components/CartPanel";

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [summary, setSummary] = useState({ totalItems: 0, subtotal: 0, currency: "USD" });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [cartOpen, setCartOpen] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const hasMounted = useRef(false);

  async function refreshCart() {
    const [cartData, summaryData] = await Promise.all([api.getCart(), api.getSummary()]);
    setCart(cartData.items || []);
    setSummary(summaryData);
  }

  useEffect(() => {
    (async () => {
      try {
        const [productData] = await Promise.all([api.getProducts(), refreshCart()]);
        setProducts(productData.products || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = search.trim()
          ? await api.searchProducts(search.trim())
          : await api.getProducts();
        if (!cancelled) {
          setProducts(data.products || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search]);

  const categories = useMemo(
    () => ["all", ...new Set(products.map(p => p.category).filter(Boolean))],
    [products]
  );
  const visibleProducts = category === "all"
    ? products
    : products.filter(p => p.category === category);

  async function openProductDetails(id) {
    setSelectedProduct(null);
    setDetailsError("");
    setDetailsLoading(true);
    try {
      const data = await api.getProduct(id);
      setSelectedProduct(data);
    } catch (err) {
      setDetailsError(err.message);
    } finally {
      setDetailsLoading(false);
    }
  }

  function closeProductDetails() {
    setSelectedProduct(null);
    setDetailsError("");
    setDetailsLoading(false);
  }

  async function addItem(product) {
    setBusyId(product.id);
    try {
      await api.addToCart(product.id, 1);
      await refreshCart();
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function changeQuantity(id, quantity) {
    try {
      if (quantity < 1) await api.removeFromCart(id);
      else await api.updateQuantity(id, quantity);
      await refreshCart();
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeItem(id) {
    try {
      await api.removeFromCart(id);
      await refreshCart();
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function clearCart() {
    try {
      await api.clearCart();
      await refreshCart();
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-shell">
      <Header count={summary.totalItems} onCartClick={() => setCartOpen(true)} />
      <main className="page">
        <section className="hero">
          <div>
            <p className="eyebrow">A LITTLE SOMETHING FOR EVERYONE</p>
            <h1>Find your next<br /><span>favourite thing.</span></h1>
            <p className="hero-copy">Good finds, great prices, and a cart that keeps everything together.</p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-circle">✦</div><div className="art-bag">🛍️</div><span className="art-spark">✳</span>
          </div>
        </section>

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button type="button" className="error-close" onClick={() => setError("")} aria-label="Dismiss error">×</button>
          </div>
        )}

        <section id="products" className="catalog-section">
          <div className="section-heading">
            <div><p className="eyebrow">THE COLLECTION</p><h2>Explore products</h2></div>
            <label className="search-box">
              <span>⌕</span>
              <input value={search} onChange={e => { setSearch(e.target.value); setCategory("all"); }}
                placeholder="Search products..." aria-label="Search products" />
            </label>
          </div>
          <div className="category-row">
            {categories.map(item => (
              <button key={item} className={`category-chip ${category === item ? "active" : ""}`}
                onClick={() => setCategory(item)}>{item === "all" ? "All products" : item}</button>
            ))}
          </div>

          {loading ? <div className="loading">Loading products...</div> : visibleProducts.length === 0
            ? <div className="empty-state">No products found. Try another search.</div>
            : <div className="product-grid">
                {visibleProducts.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAdd={addItem}
                    onSelect={openProductDetails}
                    busy={busyId === product.id}
                  />
                ))}
              </div>}
        </section>
      </main>

      <ProductModal
        product={selectedProduct}
        loading={detailsLoading}
        error={detailsError}
        onClose={closeProductDetails}
        onAdd={addItem}
        busy={selectedProduct ? busyId === selectedProduct.id : false}
      />

      <CartPanel open={cartOpen} onClose={() => setCartOpen(false)} cart={cart}
        summary={summary} onQuantity={changeQuantity} onRemove={removeItem} onClear={clearCart} />
      <footer id="about">ShopEase <span>·</span> Demo shopping experience powered by DummyJSON</footer>
    </div>
  );
}
