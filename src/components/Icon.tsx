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
