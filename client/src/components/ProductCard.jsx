import { Plus } from "lucide-react";

export default function ProductCard({ product, onAdd, onSelect, busy }) {
  return (
    <article className="product-card">
      <button
        type="button"
        className="product-image-wrap product-trigger"
        onClick={() => onSelect?.(product.id)}
        aria-label={`View details for ${product.title}`}
      >
        <img src={product.thumbnail || product.images?.[0]} alt={product.title} loading="lazy" />
        {product.discountPercentage > 0 &&
          <span className="discount-tag">-{Math.round(product.discountPercentage)}%</span>}
      </button>
      <div className="product-info">
        <p className="product-category">{product.category}</p>
        <h3 title={product.title}>
          <button type="button" className="product-title-button" onClick={() => onSelect?.(product.id)}>
            {product.title}
          </button>
        </h3>
        <div className="product-bottom">
          <div>
            <strong>${Number(product.price || 0).toFixed(2)}</strong>
            <span className="rating">★ {product.rating?.toFixed(1) || "—"}</span>
          </div>
          <button className="add-button" onClick={() => onAdd(product)} disabled={busy || product.stock === 0}>
            <Plus size={16} /> {busy ? "Adding" : product.stock === 0 ? "Sold out" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
