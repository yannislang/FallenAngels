import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import Marquee from "@/components/brand/Marquee";
import { ArrowRight } from "lucide-react";

const HERO_IMG = "https://images.pexels.com/photos/10421813/pexels-photo-10421813.jpeg";
const EDITORIAL_IMG = "https://images.unsplash.com/photo-1756276900419-868625adff43";

export default function Home() {
  const [products, setProducts] = useState([]);
  useEffect(() => {
    api.get("/products", { params: { featured: true } })
      .then((r) => setProducts(r.data.slice(0, 4)))
      .catch(() => {});
  }, []);

  return (
    <div data-testid="home-page" className="bg-black text-white">
      {/* HERO */}
      <section className="relative h-[92vh] overflow-hidden">
        <img
          src={HERO_IMG}
          alt="Fallen Angels hero"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/10 to-black" />
        <div className="relative z-10 h-full flex flex-col justify-between px-6 md:px-12 py-10">
          <div className="flex justify-between text-[10px] uppercase tracking-[0.35em] text-white/70">
            <span>DROP 001 // DESCENT</span>
            <span>MMXXV</span>
          </div>

          <div className="fade-up">
            <div className="font-heading text-[18vw] md:text-[15vw] leading-[0.82] text-white">
              FALLEN
            </div>
            <div className="font-heading text-[18vw] md:text-[15vw] leading-[0.82] outline-text -mt-4 md:-mt-8">
              ANGELS
            </div>
            <div className="mt-6 max-w-md text-xs md:text-sm leading-relaxed text-white/75">
              A streetwear cult from the descent. Cut, sewn and cursed in
              limited runs. Worn by those who left heaven.
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                data-testid="hero-shop-cta"
                to="/shop"
                className="inline-flex items-center gap-3 bg-white text-black px-6 py-3 font-heading text-xl hover-invert border-2 border-white"
              >
                ENTER THE SHOP <ArrowRight size={18} />
              </Link>
              <Link
                data-testid="hero-lookbook-cta"
                to="/shop"
                className="inline-flex items-center gap-3 border border-white/40 text-xs px-6 py-3 uppercase tracking-[0.25em] hover:border-white"
              >
                view manifesto
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Marquee text="DROP 001 · DESCENT · SHIPPING WORLDWIDE · " />

      {/* FEATURED */}
      <section className="px-6 md:px-12 py-24" data-testid="featured-section">
        <div className="flex items-end justify-between border-b border-white/15 pb-6 mb-10">
          <div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-white/50">
              /01 — Featured
            </div>
            <h2 className="font-heading text-5xl md:text-7xl mt-2">
              THE ALTAR
            </h2>
          </div>
          <Link
            to="/shop"
            className="hidden md:inline text-xs uppercase tracking-[0.25em] link-underline"
          >
            all products →
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {products.map((p, idx) => (
            <Link
              key={p.id}
              to={`/product/${p.id}`}
              data-testid={`featured-product-${p.id}`}
              className={`group ${idx % 3 === 1 ? "md:translate-y-8" : ""}`}
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-[#0a0a0a] border border-white/10">
                <img
                  src={p.image}
                  alt={p.name}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-105"
                />
                <div className="absolute top-2 left-2 text-[9px] uppercase tracking-[0.25em] bg-black/70 px-2 py-1">
                  /{String(idx + 1).padStart(2, "0")}
                </div>
              </div>
              <div className="mt-3 flex justify-between text-xs uppercase tracking-widest">
                <span>{p.name}</span>
                <span className="font-mono">${p.price.toFixed(0)}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* EDITORIAL */}
      <section className="relative h-[70vh] overflow-hidden">
        <img
          src={EDITORIAL_IMG}
          alt="editorial"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative z-10 h-full grid md:grid-cols-2 items-end px-6 md:px-12 pb-16">
          <div />
          <div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-white/60 mb-4">
              /02 — Manifesto
            </div>
            <h3 className="font-heading text-4xl md:text-6xl leading-none">
              THEY DID NOT FALL. <br />
              <span className="outline-text">THEY LEFT.</span>
            </h3>
            <p className="text-sm text-white/70 mt-6 max-w-md leading-relaxed">
              We do not chase trends. We reject the runway. Every piece is
              archival — heavyweight fabrics, brutalist cuts, silent icons for
              the ones outside the light.
            </p>
          </div>
        </div>
      </section>

      {/* SPECS STRIP */}
      <section className="grid md:grid-cols-3 border-y border-white/10">
        {[
          { k: "01", t: "MADE IN ITALY", d: "Every garment cut & sewn in Milano, Italy." },
          { k: "02", t: "LIMITED RUNS", d: "Under 300 pieces per SKU. Never restocked." },
          { k: "03", t: "FREE SHIPPING", d: "Worldwide shipping on orders over $250." },
        ].map((b) => (
          <div key={b.k} className="p-8 md:p-12 border-white/10 md:border-r last:border-r-0">
            <div className="font-mono text-xs text-white/40">/{b.k}</div>
            <div className="font-heading text-2xl md:text-3xl mt-2">{b.t}</div>
            <div className="text-xs text-white/60 mt-3 max-w-xs">{b.d}</div>
          </div>
        ))}
      </section>
    </div>
  );
}
