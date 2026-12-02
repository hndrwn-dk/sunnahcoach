"use client";

import { useEffect } from "react";

/**
 * The staggered page entrance plays on the first page of a visit only. Once it
 * has finished, this marks the document so later pages rely on the page
 * transition instead of animating twice.
 */
export function FirstLoad() {
  useEffect(() => {
    const t = setTimeout(() => {
      document.documentElement.dataset.settled = "";
    }, 1200);
    return () => clearTimeout(t);
  }, []);
  return null;
}
