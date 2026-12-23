import { useEffect } from "react";
import { X, Plus } from "lucide-react";

export default function ProductModal({ product, loading, error, onClose, onAdd, busy }) {
  useEffect(() => {
    if (!product && !loading && !error) return;
    const onKeyDown = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [product, loading, error, onClose]);

  if (!product && !loading && !error) return null;

  return (
    <>
      <button className="scrim modal-scrim" onClick={onClose} aria-label="Close product details" />
      <div className="product-modal" role="dialog" aria-modal="true" aria-label={product?.title || "Product details"}>
        <button className="icon-button modal-close" onClick={onClose} aria-label="Close details"><X size={18} /></button>
        {loading ? (
          <div className="loading">Loading product details...</div>
        ) : error ? (
          <div className="empty-state">{error}</div>
        ) : (
          <div className="modal-body">
            <div className="modal-image">
              <img src={product.thumbnail || product.images?.[0]} alt={product.title} />
              {product.discountPercentage > 0 && (
                <span className="discount-tag">-{Math.round(product.discountPercentage)}%</span>
              )}
            </div>
            <div className="modal-content">
              <p className="product-category">
                {product.category}{product.brand ? ` · ${product.brand}` : ""}
              </p>
              <h2>{product.title}</h2>
              <p className="modal-description">{product.description}</p>
              <div className="modal-meta">
                <span className="rating">★ {product.rating?.toFixed(1) || "—"}</span>
                <span className="stock-badge">
                  {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                </span>
              </div>
              <div className="modal-actions">
                <strong>${Number(product.price || 0).toFixed(2)}</strong>
                <button
                  className="add-button modal-add"
                  onClick={() => onAdd(product)}
                  disabled={busy || product.stock === 0}
                >
                  <Plus size={16} /> {busy ? "Adding..." : product.stock === 0 ? "Sold out" : "Add to cart"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
