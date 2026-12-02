import type { Practice } from "@/lib/content";
import { showDrafts } from "@/lib/site";

/** Shown on every page of a draft preview build (SHOW_DRAFTS=1). */
export function DraftBanner() {
  if (!showDrafts) return null;
  return (
    <div className="banner" role="status">
      Draft preview — not reviewed. Do not share.
    </div>
  );
}

/** A practice's review status, shown only in draft previews and only when not published. */
export function StatusBadge({ status }: { status: Practice["status"] }) {
  if (!showDrafts || status === "published") return null;
  return <span className="status">{status}</span>;
}
