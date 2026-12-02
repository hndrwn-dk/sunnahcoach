"use client";

import { useEffect, useState } from "react";
import { CheckIcon, ShareIcon } from "./Icon";

type Status = "idle" | "copied" | "failed";

/**
 * Shares a practice with the system share sheet where there is one, and
 * otherwise copies the same text to the clipboard. Nothing leaves the device
 * except through the share target the visitor picks.
 */
export function ShareButton({ title, text }: { title: string; text: string }) {
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    if (status === "idle") return;
    const t = setTimeout(() => setStatus("idle"), 2500);
    return () => clearTimeout(t);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  async function share() {
    const data = { title, text };
    if (typeof navigator.share === "function" && (!navigator.canShare || navigator.canShare(data))) {
      try {
        await navigator.share(data);
        return;
      } catch (e) {
        // The visitor closed the share sheet: nothing to do.
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    await copy();
  }

  return (
    <button type="button" className="share-button" onClick={share}>
      {status === "copied" ? <CheckIcon /> : <ShareIcon />}
      {status === "copied" ? "Copied" : status === "failed" ? "Could not copy" : "Share"}
      <span className="sr-only" role="status">
        {status === "copied" ? "Copied to the clipboard" : ""}
      </span>
    </button>
  );
}
