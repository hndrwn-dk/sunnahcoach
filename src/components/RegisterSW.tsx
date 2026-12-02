"use client";

import { useEffect } from "react";

/** Registers the offline service worker. Rendered only in production builds without drafts. */
export function RegisterSW() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Offline support is optional; the site works without it.
      });
    }
  }, []);
  return null;
}
