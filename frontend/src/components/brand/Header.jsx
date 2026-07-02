import { Link, NavLink } from "react-router-dom";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useState } from "react";

const nav = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/shop?c=hoodie", label: "Hoodies" },
  { to: "/shop?c=tee", label: "Tees" },
  { to: "/shop?c=jacket", label: "Jackets" },
];

export default function Header() {
  const { count, setOpen } = useCart();
  const [mobile, setMobile] = useState(false);

  return (
    <header
      data-testid="site-header"
      className="sticky top-0 z-40 bg-black border-b border-white/10"
    >
      <div className="grid grid-cols-3 items-center px-4 md:px-8 h-16">
        <div className="flex items-center gap-4">
          <button
            data-testid="mobile-menu-btn"
            className="md:hidden p-1"
            onClick={() => setMobile((v) => !v)}
            aria-label="Menu"
          >
            {mobile ? <X size={20} /> : <Menu size={20} />}
          </button>
          <nav className="hidden md:flex gap-6 text-xs uppercase tracking-[0.2em]">
            {nav.slice(0, 3).map((n) => (
              <NavLink
                key={n.label}
                to={n.to}
                data-testid={`nav-${n.label.toLowerCase()}`}
                className="link-underline hover:text-white text-white/70"
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <Link
          to="/"
          data-testid="brand-logo"
          className="font-heading text-xl md:text-2xl text-center tracking-tight"
        >
          FALLEN<span className="text-[#8B0000]">/</span>ANGELS
        </Link>

        <div className="flex items-center justify-end gap-5">
          <span className="hidden md:inline text-[10px] uppercase tracking-[0.25em] text-white/50">
            EST. 2025 · IT
          </span>
          <button
            data-testid="cart-toggle-btn"
            onClick={() => setOpen(true)}
            className="relative flex items-center gap-2 text-xs uppercase tracking-widest hover:text-[#8B0000]"
          >
            <ShoppingBag size={18} />
            <span className="font-mono" data-testid="cart-count">
              [{count.toString().padStart(2, "0")}]
            </span>
          </button>
        </div>
      </div>

      {mobile && (
        <div className="md:hidden border-t border-white/10 px-4 py-4 space-y-3 bg-black">
          {nav.map((n) => (
            <NavLink
              key={n.label}
              to={n.to}
              onClick={() => setMobile(false)}
              className="block text-xs uppercase tracking-[0.25em] text-white/80"
            >
              {n.label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
}
