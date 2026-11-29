"use client";
import { useEffect, useState } from "react";
import { CART_EVENT, CART_KEY, readCart } from "../lib/cart";

export function useCartItems() {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => { setItems(readCart()); setReady(true); };
    sync();
    window.addEventListener(CART_EVENT, sync);
    const onStorage = (e) => { if (e.key === CART_KEY) sync(); };
    window.addEventListener("storage", onStorage);
    return () => { window.removeEventListener(CART_EVENT, sync); window.removeEventListener("storage", onStorage); };
  }, []);
  return { items, ready };
}
