import Link from "next/link";

export const FOOTER_NOTE =
  "Sunnah Coach is independent and not affiliated with sunnah.com. It does not issue religious rulings.";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>{FOOTER_NOTE}</p>
      <Link href="/about">About and sources</Link>
    </footer>
  );
}
