export const palette = {
  jade: "#80957A",
  "jade-ink": "#ADBBA6",
  lazuli: "#203864",
  honeycomb: "#F5BE60",
  violet: "#AFA6CB",
  "violet-ink": "#C1BAD4",
  orchid: "#A42670",
  peach: "#E59470",
  "astro-dust": "#985454",
  "dark-oak": "#423831",
  "off-white": "#F8F5EF",
  night: "#16243B",
  navy: "#233650",
  slate: "#30465F",
  "slate-hover": "#30465F",
  line: "#617A94",
  muted: "#BACBDB",
  "ocean-blue": "#347EBE",
  cyan: "#69D8E7",
  turquoise: "#42C6BA",
  ocean: "#087C88",
  "ocean-crest": "#239E9F",
  "ocean-sky": "#B8D9DF",
  "sky-blue": "#6CAEDA",
  water: "#203864",
  "water-light": "#203864",
  "island-sand": "#F5BE60",
  rock: "#423831",
  "pirate-red": "#C44545",
  danger: "#E59470",
  success: "#42C6BA",
  black: "#000000",
} as const;

export function applyPalette() {
  for (const [name, color] of Object.entries(palette)) {
    document.documentElement.style.setProperty(`--${name}`, color);
  }
}
