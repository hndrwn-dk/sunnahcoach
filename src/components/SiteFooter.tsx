import Link from "next/link";
import { BookIcon } from "./Icon";

export const FOOTER_NOTE =
  "Sunnah Coach is independent and not affiliated with sunnah.com. It does not issue religious rulings.";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-card">
        <BookIcon className="site-footer-icon" />
        <div>
          <p>{FOOTER_NOTE}</p>
          <Link href="/about">
            About and sources <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
