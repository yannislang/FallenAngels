import { X, Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useNavigate } from "react-router-dom";

export default function CartDrawer() {
  const { open, setOpen, items, remove, updateQty, total } = useCart();
  const navigate = useNavigate();

  if (!open) return null;

  return (
    <div
      data-testid="cart-drawer-overlay"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        className="absolute inset-0 bg-black/85"
        onClick={() => setOpen(false)}
      />
      <aside
        data-testid="cart-drawer"
        className="relative w-full max-w-md bg-black border-l-2 border-white flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/15">
          <div className="font-heading text-3xl">CART</div>
          <button
            data-testid="cart-close-btn"
            onClick={() => setOpen(false)}
            className="p-1"
          >
            <X size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {items.length === 0 && (
            <div
              data-testid="cart-empty-message"
              className="text-xs uppercase tracking-[0.25em] text-white/50 mt-16 text-center"
            >
              // The void is empty.
            </div>
          )}
          {items.map((i) => (
            <div
              key={`${i.product_id}-${i.size}`}
              data-testid={`cart-item-${i.product_id}`}
              className="flex gap-4 border border-white/10 p-3"
            >
              <img
                src={i.image}
                alt={i.name}
                className="w-20 h-24 object-cover"
              />
              <div className="flex-1 flex flex-col justify-between text-xs">
                <div>
                  <div className="uppercase font-heading text-lg leading-none">
                    {i.name}
                  </div>
                  <div className="text-white/50 mt-1 tracking-[0.2em]">
                    SIZE {i.size}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center border border-white/20">
                    <button
                      data-testid={`qty-dec-${i.product_id}`}
                      className="p-1"
                      onClick={() =>
                        updateQty(i.product_id, i.size, i.quantity - 1)
                      }
                    >
                      <Minus size={14} />
                    </button>
                    <span
                      className="px-3 py-1 font-mono"
                      data-testid={`qty-value-${i.product_id}`}
                    >
                      {i.quantity}
                    </span>
                    <button
                      data-testid={`qty-inc-${i.product_id}`}
                      className="p-1"
                      onClick={() =>
                        updateQty(i.product_id, i.size, i.quantity + 1)
                      }
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <div className="font-mono">
                    ${(i.price * i.quantity).toFixed(2)}
                  </div>
                </div>
              </div>
              <button
                data-testid={`cart-remove-${i.product_id}`}
                onClick={() => remove(i.product_id, i.size)}
                className="text-white/40 hover:text-[#8B0000] self-start"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        <div className="border-t border-white/15 p-6 space-y-4">
          <div className="flex justify-between text-xs uppercase tracking-[0.25em]">
            <span className="text-white/50">Subtotal</span>
            <span className="font-mono" data-testid="cart-subtotal">
              ${total.toFixed(2)}
            </span>
          </div>
          <button
            data-testid="cart-view-checkout-btn"
            disabled={items.length === 0}
            onClick={() => {
              setOpen(false);
              navigate("/cart");
            }}
            className="w-full font-heading text-2xl py-4 bg-white text-black hover-invert border-2 border-white disabled:opacity-40 disabled:cursor-not-allowed"
          >
            REVIEW & CHECKOUT →
          </button>
        </div>
      </aside>
    </div>
  );
}
