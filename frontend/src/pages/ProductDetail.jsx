import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";

export default function ProductDetail() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [size, setSize] = useState("");
  const { add } = useCart();

  useEffect(() => {
    api.get(`/products/${id}`).then((r) => {
      setP(r.data);
      setSize(r.data.sizes[1] || r.data.sizes[0]);
    });
  }, [id]);

  if (!p)
    return (
      <div className="min-h-screen bg-black text-white/50 p-12 text-xs uppercase tracking-widest">
        // Loading...
      </div>
    );

  const addToCart = () => {
    if (!size) {
      toast.error("Select a size first.");
      return;
    }
    add(p, size, 1);
    toast.success(`${p.name} [${size}] added.`);
  };

  return (
    <div data-testid="product-detail-page" className="bg-black text-white min-h-screen">
      <div className="px-6 md:px-12 py-6 text-[10px] uppercase tracking-[0.3em] text-white/40">
        <Link to="/shop" className="link-underline">← back to archive</Link>
      </div>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-0 border-t border-white/10">
        {/* Gallery */}
        <div className="relative border-b lg:border-b-0 lg:border-r border-white/10">
          <img
            src={p.image}
            alt={p.name}
            className="w-full h-[70vh] lg:h-[85vh] object-cover"
          />
          <div className="absolute top-4 left-4 text-[10px] uppercase tracking-[0.3em] bg-black/70 px-2 py-1 border border-white/20 font-mono">
            SKU /{p.id.slice(0, 6).toUpperCase()}
          </div>
        </div>

        {/* Spec Sheet */}
        <div className="p-6 md:p-10 flex flex-col justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-white/40">
              /{p.category}
            </div>
            <h1 className="font-heading text-5xl md:text-6xl leading-none mt-3">
              {p.name}
            </h1>
            <div className="font-mono text-2xl mt-4" data-testid="product-price">
              ${p.price.toFixed(2)}
            </div>

            <div className="mt-8 space-y-2 text-xs">
              <div className="flex justify-between border-b border-white/10 py-2">
                <span className="text-white/40 uppercase tracking-[0.25em]">Category</span>
                <span className="uppercase">{p.category}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 py-2">
                <span className="text-white/40 uppercase tracking-[0.25em]">Stock</span>
                <span className="font-mono">{p.stock}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 py-2">
                <span className="text-white/40 uppercase tracking-[0.25em]">Made in</span>
                <span className="uppercase">Milano, IT</span>
              </div>
            </div>

            <p className="text-sm text-white/70 mt-6 leading-relaxed">
              {p.description}
            </p>

            <div className="mt-8">
              <div className="text-[10px] uppercase tracking-[0.3em] text-white/40 mb-3">
                Select size
              </div>
              <div className="flex flex-wrap gap-2">
                {p.sizes.map((s) => (
                  <button
                    key={s}
                    data-testid={`size-selector-${s.toLowerCase()}`}
                    onClick={() => setSize(s)}
                    className={`px-5 py-3 border font-mono text-sm ${
                      size === s
                        ? "bg-white text-black border-white"
                        : "border-white/25 hover:border-white"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            data-testid="add-to-cart-button"
            onClick={addToCart}
            className="mt-10 w-full font-heading text-3xl py-5 bg-white text-black hover-invert border-2 border-white"
          >
            ADD TO CART — ${p.price.toFixed(2)}
          </button>
        </div>
      </div>
    </div>
  );
}
