import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Trash2, LogOut } from "lucide-react";

const EMPTY = {
  name: "",
  category: "hoodie",
  price: "",
  description: "",
  image: "",
  featured: false,
};

export default function Admin() {
  const { user, ready, logout } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [p, o] = await Promise.all([
      api.get("/products"),
      api.get("/orders").catch(() => ({ data: [] })),
    ]);
    setProducts(p.data);
    setOrders(o.data);
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  if (!ready) return null;
  if (!user) return <Navigate to="/admin/login" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/products", {
        ...form,
        price: parseFloat(form.price),
      });
      toast.success("Product added.");
      setForm(EMPTY);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to add product");
    } finally {
      setSaving(false);
    }
  };

  const del = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await api.delete(`/products/${id}`);
    toast.success("Deleted.");
    await load();
  };

  return (
    <div data-testid="admin-page" className="bg-black text-white min-h-screen">
      <div className="px-6 md:px-12 py-8 border-b border-white/10 flex justify-between items-center">
        <div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-white/40">
            /admin — {user.email}
          </div>
          <h1 className="font-heading text-5xl md:text-6xl leading-none mt-1">
            THE COMMAND ROOM
          </h1>
        </div>
        <button
          data-testid="admin-logout-btn"
          onClick={logout}
          className="flex items-center gap-2 text-xs uppercase tracking-widest border border-white/25 px-4 py-2 hover:border-white"
        >
          <LogOut size={14} /> Logout
        </button>
      </div>

      <div className="grid lg:grid-cols-[380px_1fr]">
        {/* Form */}
        <aside className="p-6 md:p-8 border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="text-[10px] uppercase tracking-[0.3em] text-white/40">
            /new-product
          </div>
          <h2 className="font-heading text-3xl mt-1 mb-6">ADD DROP</h2>
          <form onSubmit={submit} className="space-y-4 text-sm">
            {[
              ["name", "Name"],
              ["image", "Image URL"],
              ["price", "Price (USD)"],
            ].map(([k, l]) => (
              <div key={k}>
                <label className="block text-[10px] uppercase tracking-[0.3em] text-white/40 mb-1">
                  {l}
                </label>
                <input
                  data-testid={`admin-input-${k}`}
                  required
                  value={form[k]}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  className="w-full bg-transparent border border-white/30 px-3 py-2 focus:border-white outline-none font-mono text-sm"
                />
              </div>
            ))}

            <div>
              <label className="block text-[10px] uppercase tracking-[0.3em] text-white/40 mb-1">
                Category
              </label>
              <select
                data-testid="admin-input-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full bg-black border border-white/30 px-3 py-2 focus:border-white outline-none font-mono text-sm"
              >
                {["hoodie", "tee", "jacket", "pants", "acc"].map((c) => (
                  <option key={c} value={c}>
                    {c.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.3em] text-white/40 mb-1">
                Description
              </label>
              <textarea
                data-testid="admin-input-description"
                required
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full bg-transparent border border-white/30 px-3 py-2 focus:border-white outline-none font-mono text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs uppercase tracking-widest">
              <input
                data-testid="admin-input-featured"
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  setForm({ ...form, featured: e.target.checked })
                }
              />
              Featured on homepage
            </label>

            <button
              data-testid="admin-submit-product"
              disabled={saving}
              className="w-full font-heading text-xl py-3 bg-white text-black border-2 border-white hover-invert disabled:opacity-40"
            >
              {saving ? "SAVING..." : "CAST INTO THE ARCHIVE"}
            </button>
          </form>
        </aside>

        {/* Table */}
        <div className="p-6 md:p-8">
          <div className="text-[10px] uppercase tracking-[0.3em] text-white/40">
            /inventory — {products.length}
          </div>
          <h2 className="font-heading text-3xl mt-1 mb-6">CATALOG</h2>

          <div className="border border-white/10 divide-y divide-white/10 mb-12">
            <div className="grid grid-cols-[60px_1fr_120px_100px_80px_60px] gap-3 px-4 py-3 text-[10px] uppercase tracking-[0.25em] text-white/40 bg-white/5">
              <div>IMG</div>
              <div>NAME</div>
              <div>CATEGORY</div>
              <div>PRICE</div>
              <div>FEAT.</div>
              <div>—</div>
            </div>
            {products.map((p) => (
              <div
                key={p.id}
                data-testid={`admin-row-${p.id}`}
                className="grid grid-cols-[60px_1fr_120px_100px_80px_60px] gap-3 px-4 py-2 items-center text-sm"
              >
                <img
                  src={p.image}
                  alt=""
                  className="w-12 h-14 object-cover border border-white/10"
                />
                <div className="uppercase font-heading text-lg leading-none">
                  {p.name}
                </div>
                <div className="uppercase text-xs text-white/70">
                  {p.category}
                </div>
                <div className="font-mono">${p.price.toFixed(2)}</div>
                <div className="text-xs">{p.featured ? "★" : "—"}</div>
                <button
                  data-testid={`admin-delete-${p.id}`}
                  onClick={() => del(p.id)}
                  className="text-white/40 hover:text-[#ff6666] justify-self-start"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="text-[10px] uppercase tracking-[0.3em] text-white/40">
            /orders — {orders.length}
          </div>
          <h2 className="font-heading text-3xl mt-1 mb-6">RITES COMPLETED</h2>
          <div className="border border-white/10 divide-y divide-white/10">
            <div className="grid grid-cols-[1fr_1.5fr_120px_140px] gap-3 px-4 py-3 text-[10px] uppercase tracking-[0.25em] text-white/40 bg-white/5">
              <div>DATE</div>
              <div>EMAIL</div>
              <div>AMOUNT</div>
              <div>SESSION</div>
            </div>
            {orders.length === 0 ? (
              <div className="px-4 py-6 text-xs text-white/50">
                // No orders yet.
              </div>
            ) : (
              orders.map((o) => (
                <div
                  key={o.id}
                  className="grid grid-cols-[1fr_1.5fr_120px_140px] gap-3 px-4 py-2 text-xs items-center"
                >
                  <div className="font-mono text-white/60">
                    {new Date(o.created_at).toLocaleString()}
                  </div>
                  <div>{o.email || "guest"}</div>
                  <div className="font-mono">
                    ${Number(o.amount).toFixed(2)}
                  </div>
                  <div className="font-mono text-white/50">
                    {o.session_id?.slice(0, 12)}…
                  </div>
                </div>
              ))
            )}
          </div>

          <Link
            to="/"
            className="inline-block mt-10 text-xs uppercase tracking-[0.25em] link-underline text-white/60"
          >
            ← back to storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
