import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { api } from "@/lib/api";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Minus, Plus, Trash2 } from "lucide-react";

export default function Cart() {
  const { items, remove, updateQty, total } = useCart();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const checkout = async () => {
    if (items.length === 0) {
      toast.error("Cart is empty.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post("/checkout/session", {
        items: items.map((i) => ({
          product_id: i.product_id,
          size: i.size,
          quantity: i.quantity,
        })),
        origin_url: window.location.origin,
        email: email || undefined,
      });
      window.location.href = data.url;
    } catch (e) {
      toast.error(e.response?.data?.detail || "Checkout failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="cart-page" className="bg-black text-white min-h-screen">
      <div className="px-6 md:px-12 pt-16 pb-10 border-b border-white/10">
        <div className="text-[10px] uppercase tracking-[0.3em] text-white/50">
          /cart
        </div>
        <h1 className="font-heading text-6xl md:text-8xl leading-none mt-2">
          CHECKOUT
        </h1>
      </div>

      <div className="grid lg:grid-cols-[1.6fr_1fr]">
        {/* Items */}
        <div className="p-6 md:p-12 border-b lg:border-b-0 lg:border-r border-white/10">
          {items.length === 0 ? (
            <div data-testid="cart-page-empty" className="py-24 text-center">
              <div className="text-xs uppercase tracking-[0.3em] text-white/40 mb-6">
                // The void is empty.
              </div>
              <Link
                to="/shop"
                className="inline-block bg-white text-black font-heading text-xl px-6 py-3 border-2 border-white hover-invert"
              >
                ENTER THE SHOP
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-white/10">
              {items.map((i) => (
                <li
                  key={`${i.product_id}-${i.size}`}
                  data-testid={`cart-page-item-${i.product_id}`}
                  className="flex gap-5 py-6"
                >
                  <img
                    src={i.image}
                    alt={i.name}
                    className="w-24 h-32 object-cover border border-white/10"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="font-heading text-2xl">{i.name}</div>
                      <div className="text-[10px] uppercase tracking-[0.3em] text-white/50 mt-1">
                        Size {i.size} · ${i.price.toFixed(2)} ea.
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center border border-white/20">
                        <button
                          className="p-2"
                          onClick={() =>
                            updateQty(i.product_id, i.size, i.quantity - 1)
                          }
                        >
                          <Minus size={14} />
                        </button>
                        <span className="px-3 font-mono">{i.quantity}</span>
                        <button
                          className="p-2"
                          onClick={() =>
                            updateQty(i.product_id, i.size, i.quantity + 1)
                          }
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <div className="font-mono text-lg">
                        ${(i.price * i.quantity).toFixed(2)}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => remove(i.product_id, i.size)}
                    className="self-start text-white/40 hover:text-[#8B0000]"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Summary */}
        <aside className="p-6 md:p-12 sticky top-16 h-fit">
          <div className="text-[10px] uppercase tracking-[0.3em] text-white/40 mb-4">
            Order summary
          </div>

          <div className="space-y-3 text-sm mb-6">
            <div className="flex justify-between">
              <span className="text-white/50">Subtotal</span>
              <span className="font-mono" data-testid="cart-page-subtotal">
                ${total.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Shipping</span>
              <span className="font-mono">
                {total >= 250 || total === 0 ? "FREE" : "$15.00"}
              </span>
            </div>
            <div className="flex justify-between border-t border-white/15 pt-3 font-heading text-2xl">
              <span>TOTAL</span>
              <span data-testid="cart-total">
                $
                {(total + (total >= 250 || total === 0 ? 0 : 15)).toFixed(2)}
              </span>
            </div>
          </div>

          <label className="block text-[10px] uppercase tracking-[0.3em] text-white/40 mb-2">
            Email (for receipt)
          </label>
          <input
            data-testid="checkout-email-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@void.com"
            className="w-full bg-transparent border border-white/25 px-4 py-3 mb-4 focus:border-white outline-none font-mono text-sm"
          />

          <button
            data-testid="checkout-button"
            disabled={items.length === 0 || loading}
            onClick={checkout}
            className="w-full font-heading text-2xl py-4 bg-white text-black border-2 border-white hover-invert disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? "REDIRECTING..." : "PROCEED TO STRIPE →"}
          </button>

          <p className="text-[10px] text-white/40 mt-4 leading-relaxed uppercase tracking-widest">
            Secure checkout via Stripe. You will be redirected.
          </p>
        </aside>
      </div>
    </div>
  );
}
