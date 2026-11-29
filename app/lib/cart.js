"use client";
// Client-side cart in localStorage. Items: {id, type: "test"|"package", name, code, price}. Prices are indicative only.
export const CART_KEY = "labit_cart_v1";
export const CART_EVENT = "labit-cart-updated";
export const MAX_CART = 20;

export function readCart() {
  if (typeof window === "undefined") return [];
  try {
    const arr = JSON.parse(window.localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(arr) ? arr.filter((r) => r && r.id && r.name && (r.type === "test" || r.type === "package")).slice(0, MAX_CART) : [];
  } catch {
    return [];
  }
}

export function saveCart(items) {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(items.slice(0, MAX_CART)));
  } catch { /* storage blocked: cart just will not persist */ }
  window.dispatchEvent(new Event(CART_EVENT));
}

export const itemKey = (i) => `${i.type}:${i.id}`;

export function addToCart(item) {
  const cur = readCart();
  if (cur.some((c) => itemKey(c) === itemKey(item)) || cur.length >= MAX_CART) return false;
  saveCart([...cur, { id: item.id, type: item.type, name: item.name, code: item.code || "", price: item.price ?? null }]);
  return true;
}

export function removeFromCart(key) {
  saveCart(readCart().filter((c) => itemKey(c) !== key));
}

