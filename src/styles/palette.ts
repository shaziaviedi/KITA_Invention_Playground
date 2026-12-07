export const palette = {
  jade: "#80957A",
  lazuli: "#203864",
  honeycomb: "#F5BE60",
  violet: "#AFA6CB",
  orchid: "#A42670",
  peach: "#E59470",
  "astro-dust": "#985454",
  "dark-oak": "#423831",
  "off-white": "#F8F5EF",
  night: "#111827",
  navy: "#19243A",
  slate: "#26334C",
  "slate-hover": "#26334C",
  line: "#26334C",
  muted: "#AFA6CB",
  ocean: "#087C88",
  "ocean-crest": "#239E9F",
  "ocean-sky": "#B8D9DF",
  "sky-blue": "#6CAEDA",
  water: "#203864",
  "water-light": "#203864",
  "island-sand": "#F5BE60",
  rock: "#423831",
  danger: "#A42670",
  success: "#80957A",
  black: "#000000",
} as const;

export function applyPalette() {
  for (const [name, color] of Object.entries(palette)) {
    document.documentElement.style.setProperty(`--${name}`, color);
  }
}
