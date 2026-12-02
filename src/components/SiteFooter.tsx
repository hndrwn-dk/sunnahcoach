import Link from "next/link";
import { Glyph } from "./Icon";

export const FOOTER_NOTE =
  "Sunnah Coach is an independent educational project, not affiliated with or endorsed by sunnah.com. " +
  "Hadith texts and grades come from sunnah.com. The summaries are our own and may contain mistakes. " +
  "This site does not issue religious rulings (fatwa). For a ruling, ask a qualified scholar.";

/** Where readers report a mistake. */
export const CORRECTIONS_EMAIL = "support@tursinalabs.com";
export const CORRECTIONS_HREF = `mailto:${CORRECTIONS_EMAIL}?subject=${encodeURIComponent("Sunnah Coach correction")}`;

/** Other apps from the same maker, on Google Play. */
const APPS = [
  { name: "Quran Offline", href: "https://play.google.com/store/apps/details?id=com.tursinalabs.quranoffline" },
  { name: "Prayer Cast", href: "https://play.google.com/store/apps/details?id=com.tursinalabs.prayer_cast" },
  {
    name: "Ramadan Tracker",
    href: "https://play.google.com/store/apps/details?id=com.tursinalabs.ramadan.tracker",
  },
];

const CONNECT = [
  { name: "GitHub", href: "https://github.com/hndrwn-dk" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/hendraw4n/" },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <p className="footer-kicker">Tursina Labs</p>
          <p className="footer-name">Sunnah Coach</p>
          <p className="footer-text">
            {FOOTER_NOTE} Found a mistake? <a href={CORRECTIONS_HREF}>Tell us</a>.
          </p>
        </div>

        <nav aria-label="Apps on Google Play">
          <h2 className="footer-heading">Google Play</h2>
          <ul>
            {APPS.map((app) => (
              <li key={app.name}>
                <a href={app.href} target="_blank" rel="noopener noreferrer">
                  {app.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Connect">
          <h2 className="footer-heading">Connect</h2>
          <ul>
            <li>
              <Link href="/about">About and sources</Link>
            </li>
            {CONNECT.map((link) => (
              <li key={link.name}>
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="footer-base">
        <span className="footer-made">
          Made with <Glyph id="family" className="footer-heart" /> for the Muslim community
        </span>
        <span>sunnahcoach.com</span>
      </div>
    </footer>
  );
}
