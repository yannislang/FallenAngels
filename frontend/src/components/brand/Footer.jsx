import { Link } from "react-router-dom";
import Marquee from "@/components/brand/Marquee";

export default function Footer() {
  return (
    <footer data-testid="site-footer" className="bg-black text-white border-t border-white/10 mt-24">
      <Marquee text="FALLEN · ANGELS · WORLDWIDE · MADE FOR THE VOID · " outline />
      <div className="grid md:grid-cols-4 gap-8 px-6 md:px-12 py-14 border-t border-white/10">
        <div>
          <div className="font-heading text-4xl leading-none">FALLEN/ANGELS</div>
          <p className="text-xs text-white/50 mt-4 leading-relaxed max-w-xs">
            Underground streetwear from the descent. Cut, sewn and cursed in limited runs.
          </p>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-[0.25em] text-white/40 mb-4">Shop</div>
          <ul className="space-y-2 text-sm">
            <li><Link className="link-underline" to="/shop">All</Link></li>
            <li><Link className="link-underline" to="/shop?c=hoodie">Hoodies</Link></li>
            <li><Link className="link-underline" to="/shop?c=tee">Tees</Link></li>
            <li><Link className="link-underline" to="/shop?c=jacket">Jackets</Link></li>
            <li><Link className="link-underline" to="/shop?c=pants">Pants</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-[0.25em] text-white/40 mb-4">Manifesto</div>
          <p className="text-sm text-white/70 max-w-xs leading-relaxed">
            No collections. No seasons. Drops when the sky is dark enough.
          </p>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-[0.25em] text-white/40 mb-4">Contact</div>
          <ul className="space-y-2 text-sm text-white/70">
            <li>contact@fallenangels.co</li>
            <li>Milano — Italy</li>
            <li><Link to="/admin" className="link-underline text-white/50">Staff Entrance</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-6 md:px-12 py-5 flex justify-between text-[10px] uppercase tracking-[0.3em] text-white/40">
        <span>© 2025 FALLENANGELS</span>
        <span>ALL RITES RESERVED</span>
      </div>
    </footer>
  );
}
