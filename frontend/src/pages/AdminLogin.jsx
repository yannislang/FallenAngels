import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function AdminLogin() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("admin@fallenangels.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr("");
    try {
      await login(email, password);
      toast.success("Welcome, angel.");
      nav("/admin");
    } catch (e) {
      const d = e.response?.data?.detail;
      const msg = typeof d === "string" ? d : "Invalid credentials";
      setErr(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-testid="admin-login-page"
      className="bg-black text-white min-h-[80vh] grid place-items-center px-6"
    >
      <form
        onSubmit={submit}
        className="w-full max-w-md border-2 border-white p-8 hard-shadow-red"
      >
        <div className="text-[10px] uppercase tracking-[0.3em] text-white/40">
          /admin
        </div>
        <h1 className="font-heading text-5xl leading-none mt-2">STAFF ENTRANCE</h1>
        <p className="text-xs text-white/50 mt-3 uppercase tracking-widest">
          Sign in to manage the archive.
        </p>

        <label className="block text-[10px] uppercase tracking-[0.3em] text-white/40 mt-8 mb-2">
          Email
        </label>
        <input
          data-testid="admin-email-input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full bg-transparent border border-white/30 px-4 py-3 focus:border-white outline-none font-mono"
        />

        <label className="block text-[10px] uppercase tracking-[0.3em] text-white/40 mt-6 mb-2">
          Password
        </label>
        <input
          data-testid="admin-password-input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full bg-transparent border border-white/30 px-4 py-3 focus:border-white outline-none font-mono"
        />

        {err && (
          <div
            data-testid="admin-login-error"
            className="mt-4 text-xs text-[#ff6666] uppercase tracking-widest"
          >
            // {err}
          </div>
        )}

        <button
          data-testid="admin-login-submit"
          disabled={loading}
          className="mt-8 w-full font-heading text-2xl py-3 bg-white text-black border-2 border-white hover-invert disabled:opacity-40"
        >
          {loading ? "..." : "ENTER"}
        </button>
      </form>
    </div>
  );
}
