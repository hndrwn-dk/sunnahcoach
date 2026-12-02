/**
 * The soft illustrated sky behind the top of every page: a mosque among trees
 * and hills, drawn in tints of the accent colour. Decorative only.
 */
export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <svg viewBox="0 0 640 440" fill="currentColor" preserveAspectRatio="xMaxYMax meet">
        <path d="M0 360C120 300 220 320 330 350S540 300 640 330V440H0Z" opacity="0.06" />

        {/* far minaret and trees */}
        <g opacity="0.09">
          <rect x="298" y="236" width="12" height="150" />
          <path d="M298 236c0-9 3-13 6-20 3 7 6 11 6 20Z" />
          <rect x="294" y="262" width="20" height="5" rx="1" />
          <circle cx="262" cy="352" r="30" />
          <circle cx="232" cy="366" r="22" />
        </g>

        {/* mosque */}
        <g opacity="0.15">
          <rect x="340" y="300" width="172" height="86" />
          <path d="M366 300c0-42 28-58 60-94 32 36 60 52 60 94Z" />
          <rect x="424.5" y="184" width="3" height="24" rx="1.5" />
          <circle cx="426" cy="180" r="4" />
          <path d="M332 300c0-15 9-21 18-33 9 12 18 18 18 33Z" />
          <path d="M484 300c0-15 9-21 18-33 9 12 18 18 18 33Z" />
          <rect x="546" y="150" width="20" height="236" />
          <rect x="540" y="204" width="32" height="8" rx="2" />
          <rect x="542" y="276" width="28" height="6" rx="2" />
          <path d="M546 150c0-14 5-20 10-31 5 11 10 17 10 31Z" />
          <rect x="555" y="100" width="2" height="20" rx="1" />
          <circle cx="556" cy="97" r="3" />
        </g>
        <g fill="var(--bg)" opacity="0.55">
          <path d="M360 386v-40a11 11 0 0 1 22 0v40Z" />
          <path d="M398 386v-40a11 11 0 0 1 22 0v40Z" />
          <path d="M436 386v-40a11 11 0 0 1 22 0v40Z" />
          <path d="M474 386v-40a11 11 0 0 1 22 0v40Z" />
        </g>

        {/* near trees */}
        <g opacity="0.14">
          <circle cx="604" cy="340" r="38" />
          <circle cx="628" cy="312" r="24" />
          <circle cx="578" cy="362" r="24" />
          <rect x="601" y="360" width="6" height="30" />
          <circle cx="322" cy="364" r="20" />
        </g>

        <path d="M0 402C160 362 300 392 420 382S580 362 640 374V440H0Z" opacity="0.1" />

        {/* birds */}
        <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.35">
          <path d="M246 128q9-9 17 0q8-9 17 0" />
          <path d="M300 96q6-6 11 0q5-6 11 0" />
        </g>
      </svg>
    </div>
  );
}
