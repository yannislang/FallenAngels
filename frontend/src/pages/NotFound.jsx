import { Link } from "react-router-dom";
export default function NotFound() {
  return (
    <div data-testid="not-found-page" className="bg-black text-white min-h-[70vh] grid place-items-center px-6">
      <div className="text-center">
        <div className="font-heading text-[22vw] leading-none outline-text">404</div>
        <p className="mt-4 text-xs uppercase tracking-[0.3em] text-white/50">
          // You wandered too far from the light.
        </p>
        <Link
          to="/"
          className="mt-8 inline-block bg-white text-black font-heading text-xl px-6 py-3 border-2 border-white hover-invert"
        >
          RETURN HOME
        </Link>
      </div>
    </div>
  );
}
