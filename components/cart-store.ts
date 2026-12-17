"use client";

import { useSyncExternalStore } from "react";

const storageKey = "cas-cart";
const changeEvent = "cas-cart-change";
const idPattern = /^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/;
const emptyCart: string[] = [];
let cachedRaw = "";
let cachedCart: string[] = emptyCart;

function readCart() {
  const raw = localStorage.getItem(storageKey) || "[]";
  if (raw === cachedRaw) return cachedCart;
  cachedRaw = raw;
  try {
    const parsed = JSON.parse(raw) as unknown;
    const ids = Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string" && idPattern.test(id)).slice(0, 30)
      : [];
    cachedCart = ids.length === 0 ? emptyCart : ids;
  } catch {
    cachedCart = emptyCart;
  }
  return cachedCart;
}

function writeCart(ids: string[]) {
  localStorage.setItem(storageKey, JSON.stringify(ids.slice(0, 30)));
  window.dispatchEvent(new Event(changeEvent));
}

function serverCart() {
  return emptyCart;
}

function subscribe(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useCart() {
  const ids = useSyncExternalStore(subscribe, readCart, serverCart);

  return {
    ids,
    add(ids: string[]) {
      const current = readCart();
      const next = [...current];
      for (const id of ids) {
        if (idPattern.test(id) && !next.includes(id)) next.push(id);
      }
      writeCart(next);
    },
    toggle(id: string) {
      const current = readCart();
      writeCart(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    },
    remove(id: string) {
      writeCart(readCart().filter((item) => item !== id));
    },
    clear() {
      writeCart([]);
    },
  };
}
