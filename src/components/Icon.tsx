import type { PersonaId } from "@/lib/vocab";

type IconProps = { className?: string };

const base = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function ChevronRight({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function ChevronLeft({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="m15 6-6 6 6 6" />
    </svg>
  );
}

export function BookIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z" />
      <path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z" />
    </svg>
  );
}

function ChildIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="7" r="3" />
      <path d="M7 21v-4a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function SpouseIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="9" cy="13" r="5" />
      <circle cx="15" cy="13" r="5" />
      <path d="m10 4 2-2 2 2" />
    </svg>
  );
}

function ParentIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="9" cy="6" r="2.75" />
      <path d="M3.5 21v-5a5.5 5.5 0 0 1 11 0" />
      <circle cx="17.5" cy="11" r="2" />
      <path d="M14.5 21v-2.5a3 3 0 0 1 6 0V21" />
    </svg>
  );
}

const PERSONA_ICONS: Record<PersonaId, (p: IconProps) => React.JSX.Element> = {
  child: ChildIcon,
  spouse: SpouseIcon,
  parent: ParentIcon,
};

export function PersonaIcon({ id, className }: { id: PersonaId } & IconProps) {
  const Icon = PERSONA_ICONS[id];
  return <Icon className={className} />;
}

/** The site mark: a pointed arch within an arch. */
export function Logo({ className }: IconProps) {
  return (
    <svg {...base} strokeWidth={2.25} className={className}>
      <path d="M4 21v-9c0-4 3-6.2 8-10 5 3.8 8 6 8 10v9" />
      <path d="M9 21v-6.5c0-1.6 1.2-2.7 3-4 1.8 1.3 3 2.4 3 4V21" />
    </svg>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <svg {...base} strokeWidth={2.5} className={className}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function ShareNodesIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="18" cy="5.5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="18.5" r="2.5" />
      <path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1" />
    </svg>
  );
}

export function WhatsAppIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Z" />
      <path
        d="M9.2 8.2c-.4 0-.8.4-.8 1.1 0 2.5 3.1 5.9 6 5.9.8 0 1.3-.5 1.3-1l-.1-.6-1.6-.8-.9.9c-1-.4-2.1-1.5-2.6-2.5l.8-.9-.7-1.8Z"
        fill="currentColor"
        strokeWidth={1}
      />
    </svg>
  );
}

export function TelegramIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M20.5 4.5 3.5 11.2l5.6 1.9 1.9 6 3-3.6 4.6 3.4 1.9-14.4Z" />
      <path d="m9.1 13.1 8.4-6" />
    </svg>
  );
}

export function XIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4.5 4.5h4l11 15h-4Z" />
      <path d="m19 4.5-6 6.6M5 19.5l6.1-6.7" />
    </svg>
  );
}

export function FacebookIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M14 21v-7.5h2.6l.4-3H14V8.8c0-.9.3-1.5 1.6-1.5H17V4.6a19 19 0 0 0-2.3-.1c-2.3 0-3.8 1.4-3.8 3.9v2.1H8.5v3h2.4V21" />
    </svg>
  );
}

export function LinkIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </svg>
  );
}

export function MoreIcon({ className }: IconProps) {
  return (
    <svg {...base} strokeWidth={3} className={className}>
      <path d="M6 12h.01M12 12h.01M18 12h.01" />
    </svg>
  );
}

export function ExternalIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M14 4h6v6M20 4l-9 9" />
      <path d="M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" />
    </svg>
  );
}

const GLYPHS = {
  // sections
  day: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2.5" />
      <path d="M8 3v4M16 3v4M4 10h16" />
    </>
  ),
  relationships: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 20v-1.5a5.5 5.5 0 0 1 11 0V20" />
      <circle cx="17" cy="9" r="2.25" />
      <path d="M16 14.2a4.2 4.2 0 0 1 4.5 4.2V20" />
    </>
  ),
  situations: (
    <>
      <path d="M9 17.5h6M10 20.5h4" />
      <path d="M8.5 14.5a6 6 0 1 1 7 0c-.6.5-1 1.2-1 2v1h-5v-1c0-.8-.4-1.5-1-2Z" />
    </>
  ),
  // times of day
  wake: (
    <>
      <path d="M3 19h18M6 15a6 6 0 0 1 12 0" />
      <path d="M12 3v3M4.5 7.5l2 2M19.5 7.5l-2 2" />
    </>
  ),
  wash: <path d="M12 3.5c3 3.6 5.5 6.4 5.5 10a5.5 5.5 0 0 1-11 0c0-3.6 2.5-6.4 5.5-10Z" />,
  morning: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
    </>
  ),
  eat: (
    <>
      <path d="M4 11h16a8 8 0 0 1-16 0Z" />
      <path d="M9 21h6M9 4.5c0 1.2 1 1.3 1 2.5M13 3.5c0 1.4 1.2 1.8 1.2 3.5" />
    </>
  ),
  work: (
    <>
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z" />
      <path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z" />
    </>
  ),
  home: (
    <>
      <path d="m3.5 11.5 8.5-7.5 8.5 7.5" />
      <path d="M6 10v9.5h12V10M10 19.5v-5h4v5" />
    </>
  ),
  evening: (
    <>
      <path d="M3 19h18M6 15a6 6 0 0 1 12 0" />
      <path d="M12 6V3M9.5 4.5 12 7l2.5-2.5" />
    </>
  ),
  sleep: <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" />,
  // relationships
  allah: (
    <>
      <path d="M16.5 15.5A7 7 0 0 1 8 5a7 7 0 1 0 8.5 10.5Z" />
      <path d="m17 4 .9 2.1L20 7l-2.1.9L17 10l-.9-2.1L14 7l2.1-.9Z" />
    </>
  ),
  self: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20.5v-1a7 7 0 0 1 14 0v1" />
    </>
  ),
  family: <path d="M12 20s-7.5-4.5-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10Z" />,
  neighbours: (
    <>
      <path d="m2.5 12 5-4.5 5 4.5M4.5 11v8.5h6V11" />
      <path d="m11.5 9.5 4-3.5 6 5.5M19.5 10.5v9h-9" />
    </>
  ),
  society: (
    <>
      <circle cx="12" cy="7" r="2.75" />
      <path d="M7 20v-2a5 5 0 0 1 10 0v2" />
      <circle cx="5" cy="10" r="2" />
      <circle cx="19" cy="10" r="2" />
      <path d="M2 19v-1a3 3 0 0 1 3-3M22 19v-1a3 3 0 0 0-3-3" />
    </>
  ),
} as const;

export type GlyphId = keyof typeof GLYPHS;

/** An icon for a section, a time of day or a relationship. Situations share one icon. */
export function Glyph({ id, className }: { id: string } & IconProps) {
  const shape = GLYPHS[id as GlyphId] ?? GLYPHS.situations;
  return (
    <svg {...base} className={className}>
      {shape}
    </svg>
  );
}
