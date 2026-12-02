"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import type { ShareLinks } from "@/lib/share";
import { CheckIcon, FacebookIcon, LinkIcon, MoreIcon, ShareNodesIcon, TelegramIcon, WhatsAppIcon, XIcon } from "./Icon";

type Option = { key: string; label: string; icon: ReactNode; href?: string; onSelect?: () => void };

const RADIUS = 76;

const noSubscribe = () => () => {};
/** Whether the browser has a system share sheet. False on the server and until hydrated. */
function useCanShare(): boolean {
  return useSyncExternalStore(
    noSubscribe,
    () => typeof navigator.share === "function",
    () => false,
  );
}

/**
 * A share icon that fans out the places a hadith can be shared to: WhatsApp,
 * Telegram, X, Facebook, copy, and the system share sheet where there is one.
 * Nothing leaves the device except through the option the visitor picks.
 */
export function ShareButton({ title, text, links }: { title: string; text: string; links: ShareLinks }) {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<"right" | "left">("right");
  const [copied, setCopied] = useState(false);
  const canShare = useCanShare();
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(t);
  }, [copied]);

  function onToggle() {
    if (!open) {
      // Fan out towards the side of the screen with room for it.
      const r = toggle.current?.getBoundingClientRect();
      setSide(r && r.right + RADIUS + 32 > window.innerWidth ? "left" : "right");
    }
    setOpen(!open);
  }

  async function copy() {
    setOpen(false);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  async function nativeShare() {
    setOpen(false);
    try {
      await navigator.share({ title, text });
    } catch {
      // Closed or refused: nothing to do.
    }
  }

  const options: Option[] = [
    { key: "whatsapp", label: "WhatsApp", icon: <WhatsAppIcon />, href: links.whatsapp },
    { key: "telegram", label: "Telegram", icon: <TelegramIcon />, href: links.telegram },
    { key: "x", label: "X", icon: <XIcon />, href: links.x },
    { key: "facebook", label: "Facebook", icon: <FacebookIcon />, href: links.facebook },
    { key: "copy", label: "Copy text", icon: <LinkIcon />, onSelect: copy },
    ...(canShare ? [{ key: "more", label: "More options", icon: <MoreIcon />, onSelect: nativeShare }] : []),
  ];

  // A half circle from straight up to straight down, on the chosen side.
  const step = options.length > 1 ? Math.PI / (options.length - 1) : 0;
  const place = (i: number): CSSProperties => {
    const a = -Math.PI / 2 + i * step;
    const x = Math.cos(a) * RADIUS * (side === "right" ? 1 : -1);
    const y = Math.sin(a) * RADIUS;
    return { "--x": `${x.toFixed(1)}px`, "--y": `${y.toFixed(1)}px`, "--i": i } as CSSProperties;
  };

  return (
    <div className="share" ref={root} data-open={open || undefined}>
      <button
        ref={toggle}
        type="button"
        className="share-toggle"
        aria-expanded={open}
        onClick={onToggle}
      >
        {copied ? <CheckIcon /> : <ShareNodesIcon />}
        <span className="sr-only">{copied ? "Copied" : "Share"}</span>
      </button>
      <ul className="share-options" aria-label="Share to">
        {options.map((o, i) => (
          <li key={o.key} style={place(i)}>
            {o.href ? (
              <a
                className={`share-option share-${o.key}`}
                href={o.href}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={open ? 0 : -1}
                title={o.label}
                onClick={() => setOpen(false)}
              >
                {o.icon}
                <span className="sr-only">{o.label} (opens in a new tab)</span>
              </a>
            ) : (
              <button
                type="button"
                className={`share-option share-${o.key}`}
                tabIndex={open ? 0 : -1}
                title={o.label}
                onClick={o.onSelect}
              >
                {o.icon}
                <span className="sr-only">{o.label}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
      <span className="sr-only" role="status">
        {copied ? "Copied to the clipboard" : ""}
      </span>
    </div>
  );
}
