"use client";

import { useSyncExternalStore } from "react";

const EVENT = "platevue:hash";

function subscribe(cb: () => void) {
  window.addEventListener("popstate", cb);
  window.addEventListener("hashchange", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener("hashchange", cb);
    window.removeEventListener(EVENT, cb);
  };
}

function read() {
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return "";
  }
}

/**
 * The URL hash as React state ("" on the server). Used instead of a query string because it
 * keeps the page prerendered and matches the same precached page offline.
 */
export function useHash(): string {
  return useSyncExternalStore(subscribe, read, () => "");
}

/** "push" adds a step for the phone's back button; "replace" doesn't. */
export function setHash(hash: string, mode: "push" | "replace") {
  const url = location.pathname + location.search + (hash ? `#${encodeURIComponent(hash)}` : "");
  if (mode === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event(EVENT));
}
