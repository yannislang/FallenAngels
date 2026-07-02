import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "@/lib/api";

const CATS = [
  { key: "", label: "ALL" },
  { key: "hoodie", label: "HOODIES" },
  { key: "tee", label: "TEES" },
  { key: "jacket", label: "JACKETS" },
  { key: "pants", label: "PANTS" },
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get("c") || "";
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get("/products", { params: category ? { category } : {} })
      .then((r) => setProducts(r.data))
      .finally(() => setLoading(false));
  }, [category]);

  const setCat = (k) => {
    if (k) setParams({ c: k });
    else setParams({});
  };

  return (
    <div data-testid="shop-page" className="bg-black text-white min-h-screen">
      <div className="px-6 md:px-12 pt-16 pb-8 border-b border-white/10">
        <div className="text-[10px] uppercase tracking-[0.3em] text-white/50">
          /shop — {products.length} items
        </div>
        <h1 className="font-heading text-6xl md:text-8xl leading-none mt-2">
          THE ARCHIVE
        </h1>
      </div>

      <div className="grid md:grid-cols-[220px_1fr]">
        {/* Filters */}
        <aside className="border-b md:border-b-0 md:border-r border-white/10 p-6 md:sticky md:top-16 md:h-fit">
          <div className="text-[10px] uppercase tracking-[0.3em] text-white/40 mb-4">
            Category
          </div>
          <ul className="space-y-2 text-sm">
            {CATS.map((c) => (
              <li key={c.key || "all"}>
                <button
                  data-testid={`filter-${c.key || "all"}`}
                  onClick={() => setCat(c.key)}
                  className={`uppercase tracking-[0.2em] text-left w-full py-1 border-l-2 pl-3 transition-colors ${
                    category === c.key
                      ? "border-white text-white"
                      : "border-transparent text-white/50 hover:text-white"
                  }`}
                >
                  {c.label}
                </button>
              </li>
            ))}
          </ul>

          <div className="text-[10px] uppercase tracking-[0.3em] text-white/40 mt-10 mb-4">
            Notes
          </div>
          <p className="text-xs text-white/60 leading-relaxed">
            Limited runs. Sold once. Sizing runs oversized — order true to size.
          </p>
        </aside>

        {/* Grid */}
        <div className="p-6 md:p-12">
          {loading ? (
            <div className="text-xs uppercase tracking-widest text-white/50">
              // Loading archive...
            </div>
          ) : products.length === 0 ? (
            <div className="text-xs uppercase tracking-widest text-white/50">
              // Nothing here yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
              {products.map((p, idx) => (
                <Link
                  key={p.id}
                  to={`/product/${p.id}`}
                  data-testid={`product-card-${p.id}`}
                  className={`group ${
                    idx % 5 === 2 ? "lg:translate-y-10" : ""
                  }`}
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#0a0a0a] border border-white/10">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                    />
                    <div className="absolute top-2 left-2 text-[9px] uppercase tracking-[0.25em] bg-black/70 px-2 py-1 font-mono">
                      /{String(idx + 1).padStart(3, "0")}
                    </div>
                    <div className="absolute bottom-0 inset-x-0 bg-white text-black translate-y-full group-hover:translate-y-0 transition-transform duration-300 py-3 text-center text-xs uppercase tracking-[0.3em]">
                      view →
                    </div>
                  </div>
                  <div className="mt-3 flex justify-between text-xs uppercase tracking-widest">
                    <span>{p.name}</span>
                    <span className="font-mono">${p.price.toFixed(0)}</span>
                  </div>
                  <div className="text-[10px] text-white/40 mt-1 uppercase tracking-[0.25em]">
                    {p.category}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
