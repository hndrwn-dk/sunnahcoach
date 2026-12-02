import { ViewTransition } from "react";

/** Transition types set on links: deeper into the site, or back out. */
export const FORWARD = ["nav-forward"];
export const BACK = ["nav-back"];
export const SWAP = ["nav-swap"];

const DIRECTIONAL = { "nav-forward": "nav-forward", "nav-back": "nav-back", "nav-swap": "swap", default: "none" };

/**
 * Wraps a page so that forward links slide it in from the right and back links
 * from the left. Navigations with no type (browser back, plain links) do not animate.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter={DIRECTIONAL} exit={DIRECTIONAL} default="none">
      {children}
    </ViewTransition>
  );
}
