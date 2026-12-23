import { ShoppingBag } from "lucide-react";

export default function Header({ count, onCartClick }) {
  return (
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">s.</span> shopease</a>
      <nav><a href="#products">Shop</a><a href="#about">About</a></nav>
      <button className="cart-button" onClick={onCartClick} aria-label={`Open cart, ${count} items`}>
        <ShoppingBag size={19} /><span>Cart</span><b>{count}</b>
      </button>
    </header>
  );
}