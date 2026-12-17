"use client";

import { useSyncExternalStore } from "react";

const storageKey = "cas-selection";
const changeEvent = "cas-selection-change";
const idPattern = /^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/;
const emptySelection: string[] = [];
let cachedRaw = "";
let cachedSelection: string[] = emptySelection;

function readSelection() {
  const raw = sessionStorage.getItem(storageKey) || "[]";
  if (raw === cachedRaw) return cachedSelection;
  cachedRaw = raw;
  try {
    const parsed = JSON.parse(raw) as unknown;
    const ids = Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string" && idPattern.test(id)).slice(0, 40)
      : [];
    cachedSelection = ids.length === 0 ? emptySelection : ids;
  } catch {
    cachedSelection = emptySelection;
  }
  return cachedSelection;
}

function writeSelection(ids: string[]) {
  const next = ids.slice(0, 40);
  sessionStorage.setItem(storageKey, JSON.stringify(next));
  cachedRaw = JSON.stringify(next);
  cachedSelection = next.length === 0 ? emptySelection : next;
  window.dispatchEvent(new Event(changeEvent));
}

function serverSelection() {
  return emptySelection;
}

function subscribe(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  return () => window.removeEventListener(changeEvent, onChange);
}

export function useSelection() {
  const ids = useSyncExternalStore(subscribe, readSelection, serverSelection);
  return {
    ids,
    toggle(id: string) {
      const current = readSelection();
      writeSelection(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    },
    clear() {
      writeSelection([]);
    },
  };
}
