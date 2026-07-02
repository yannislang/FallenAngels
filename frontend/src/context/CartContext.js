import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "fa_cart_v1";
const CartCtx = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch (e) {
      /* noop */
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const add = (product, size, qty = 1) => {
    setItems((prev) => {
      const key = `${product.id}::${size}`;
      const idx = prev.findIndex((i) => `${i.product_id}::${i.size}` === key);
      if (idx >= 0) {
        const clone = [...prev];
        clone[idx] = { ...clone[idx], quantity: clone[idx].quantity + qty };
        return clone;
      }
      return [
        ...prev,
        {
          product_id: product.id,
          size,
          quantity: qty,
          name: product.name,
          price: product.price,
          image: product.image,
        },
      ];
    });
    setOpen(true);
  };

  const remove = (product_id, size) =>
    setItems((prev) =>
      prev.filter((i) => !(i.product_id === product_id && i.size === size))
    );

  const updateQty = (product_id, size, quantity) =>
    setItems((prev) =>
      prev.map((i) =>
        i.product_id === product_id && i.size === size
          ? { ...i, quantity: Math.max(1, Math.min(10, quantity)) }
          : i
      )
    );

  const clear = () => setItems([]);

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartCtx.Provider
      value={{ items, open, setOpen, add, remove, updateQty, clear, total, count }}
    >
      {children}
    </CartCtx.Provider>
  );
}

export const useCart = () => useContext(CartCtx);
