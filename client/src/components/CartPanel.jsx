import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";

export default function CartPanel({ open, onClose, cart, summary, onQuantity, onRemove, onClear }) {
  return (
    <>
      {open && <button className="scrim" onClick={onClose} aria-label="Close cart overlay" />}
      <aside className={`cart-panel ${open ? "open" : ""}`} aria-hidden={!open}>
        <div className="cart-heading">
          <div><p className="eyebrow">YOUR PICKS</p><h2>Your cart <span>({summary.totalItems})</span></h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close cart"><X /></button>
        </div>
        {cart.length === 0 ? <div className="cart-empty"><ShoppingBag size={38} /><h3>Your cart is empty</h3><p>Add something you love.</p></div> :
          <>
            <div className="cart-items">
              {cart.map(item => (
                <div className="cart-item" key={item.id}>
                  <img src={item.thumbnail} alt={item.title} />
                  <div className="cart-item-main">
                    <h3>{item.title}</h3><strong>${Number(item.price || 0).toFixed(2)}</strong>
                    <div className="quantity-control">
                      <button onClick={() => onQuantity(item.id, item.quantity - 1)} aria-label={`Decrease ${item.title}`}><Minus size={13} /></button>
                      <span>{item.quantity}</span>
                      <button onClick={() => onQuantity(item.id, item.quantity + 1)} aria-label={`Increase ${item.title}`}><Plus size={13} /></button>
                    </div>
                  </div>
                  <button className="remove-button" onClick={() => onRemove(item.id)} aria-label={`Remove ${item.title}`}><Trash2 size={17} /></button>
                </div>
              ))}
            </div>
            <div className="cart-footer">
              <button className="clear-button" onClick={onClear}>Clear cart</button>
              <div className="subtotal"><span>Subtotal</span><strong>${Number(summary.subtotal || 0).toFixed(2)}</strong></div>
              <p className="cart-note">Shipping and taxes are not included.</p>
              <button className="checkout-button" onClick={() => alert("Demo only — checkout is not connected.")}>Continue to checkout</button>
            </div>
          </>}
      </aside>
    </>
  );
}
