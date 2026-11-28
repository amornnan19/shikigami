export const AGENT_COLORS = [
  {
    name: "slate",
    label: "Sumi",
    swatch: "bg-agent-slate",
    tint: "text-agent-slate",
    chip: "bg-agent-slate/15 text-agent-slate-text",
    avatar: "bg-agent-slate/17 text-agent-slate-text ring-1 ring-inset ring-agent-slate/30",
  },
  {
    name: "red",
    label: "Akane",
    swatch: "bg-agent-red",
    tint: "text-agent-red",
    chip: "bg-agent-red/15 text-agent-red-text",
    avatar: "bg-agent-red/17 text-agent-red-text ring-1 ring-inset ring-agent-red/30",
  },
  {
    name: "orange",
    label: "Kaki",
    swatch: "bg-agent-orange",
    tint: "text-agent-orange",
    chip: "bg-agent-orange/15 text-agent-orange-text",
    avatar: "bg-agent-orange/17 text-agent-orange-text ring-1 ring-inset ring-agent-orange/30",
  },
  {
    name: "amber",
    label: "Kincha",
    swatch: "bg-agent-amber",
    tint: "text-agent-amber",
    chip: "bg-agent-amber/15 text-agent-amber-text",
    avatar: "bg-agent-amber/17 text-agent-amber-text ring-1 ring-inset ring-agent-amber/30",
  },
  {
    name: "green",
    label: "Matcha",
    swatch: "bg-agent-green",
    tint: "text-agent-green",
    chip: "bg-agent-green/15 text-agent-green-text",
    avatar: "bg-agent-green/17 text-agent-green-text ring-1 ring-inset ring-agent-green/30",
  },
  {
    name: "teal",
    label: "Sabi",
    swatch: "bg-agent-teal",
    tint: "text-agent-teal",
    chip: "bg-agent-teal/15 text-agent-teal-text",
    avatar: "bg-agent-teal/17 text-agent-teal-text ring-1 ring-inset ring-agent-teal/30",
  },
  {
    name: "blue",
    label: "Ai",
    swatch: "bg-agent-blue",
    tint: "text-agent-blue",
    chip: "bg-agent-blue/15 text-agent-blue-text",
    avatar: "bg-agent-blue/17 text-agent-blue-text ring-1 ring-inset ring-agent-blue/30",
  },
  {
    name: "violet",
    label: "Fuji",
    swatch: "bg-agent-violet",
    tint: "text-agent-violet",
    chip: "bg-agent-violet/15 text-agent-violet-text",
    avatar: "bg-agent-violet/17 text-agent-violet-text ring-1 ring-inset ring-agent-violet/30",
  },
  {
    name: "pink",
    label: "Ume",
    swatch: "bg-agent-pink",
    tint: "text-agent-pink",
    chip: "bg-agent-pink/15 text-agent-pink-text",
    avatar: "bg-agent-pink/17 text-agent-pink-text ring-1 ring-inset ring-agent-pink/30",
  },
] as const;

const FALLBACK = AGENT_COLORS[0];

function entryFor(color: string) {
  return AGENT_COLORS.find((entry) => entry.name === color) ?? FALLBACK;
}

export function swatchClass(color: string) {
  return entryFor(color).swatch;
}

export function chipClass(color: string) {
  return entryFor(color).chip;
}

export function tintClass(color: string) {
  return entryFor(color).tint;
}

export function avatarClass(color: string) {
  return entryFor(color).avatar;
}
