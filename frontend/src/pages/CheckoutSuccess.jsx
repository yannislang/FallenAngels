import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "@/lib/api";
import { useCart } from "@/context/CartContext";

export default function CheckoutSuccess() {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const [status, setStatus] = useState("checking"); // checking | paid | expired | error
  const [amount, setAmount] = useState(null);
  const { clear } = useCart();
  const cleared = useRef(false);

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      return;
    }
    let attempts = 0;
    const poll = async () => {
      attempts += 1;
      try {
        const { data } = await api.get(`/checkout/status/${sessionId}`);
        if (data.payment_status === "paid") {
          setAmount(data.amount);
          setStatus("paid");
          if (!cleared.current) {
            clear();
            cleared.current = true;
          }
          return;
        }
        if (data.status === "expired") {
          setStatus("expired");
          return;
        }
        if (attempts >= 8) {
          setStatus("error");
          return;
        }
        setTimeout(poll, 2000);
      } catch {
        setStatus("error");
      }
    };
    poll();
    // eslint-disable-next-line
  }, [sessionId]);

  return (
    <div
      data-testid="checkout-success-page"
      className="bg-black text-white min-h-[80vh] flex items-center px-6 md:px-12"
    >
      <div className="max-w-3xl">
        {status === "checking" && (
          <>
            <div className="text-[10px] uppercase tracking-[0.3em] text-white/40">
              /polling — session {sessionId?.slice(0, 10)}
            </div>
            <h1 className="font-heading text-6xl md:text-8xl leading-none mt-3">
              CONFIRMING RITE...
            </h1>
            <p className="text-sm text-white/60 mt-4 uppercase tracking-widest">
              // Hold. We are asking the void.
            </p>
          </>
        )}

        {status === "paid" && (
          <>
            <div className="text-[10px] uppercase tracking-[0.3em] text-[#8B0000]">
              /confirmed
            </div>
            <h1
              data-testid="success-message"
              className="font-heading text-6xl md:text-8xl leading-none mt-3"
            >
              WELCOME, <br />
              <span className="outline-text">FALLEN ONE.</span>
            </h1>
            <p className="text-sm text-white/70 mt-6 max-w-md leading-relaxed">
              Your order was accepted. A confirmation was cast into the ether.
              {amount != null && (
                <>
                  {" "}Amount charged:{" "}
                  <span className="font-mono text-white">
                    ${Number(amount).toFixed(2)}
                  </span>
                </>
              )}
            </p>
            <Link
              to="/shop"
              className="inline-block mt-10 bg-white text-black font-heading text-2xl px-6 py-4 border-2 border-white hover-invert"
            >
              RETURN TO THE ARCHIVE
            </Link>
          </>
        )}

        {(status === "expired" || status === "error") && (
          <>
            <div className="text-[10px] uppercase tracking-[0.3em] text-[#8B0000]">
              /failed
            </div>
            <h1 className="font-heading text-6xl md:text-8xl leading-none mt-3">
              THE RITE WAS BROKEN.
            </h1>
            <p className="text-sm text-white/60 mt-4">
              Your session expired or could not be verified. Try again.
            </p>
            <Link
              to="/cart"
              className="inline-block mt-8 border-2 border-white px-6 py-3 font-heading text-xl hover-invert"
            >
              BACK TO CART
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
