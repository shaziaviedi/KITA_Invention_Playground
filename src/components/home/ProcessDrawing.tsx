export type InventionMoment = "imagine" | "build" | "test" | "improve";
const paths: Record<InventionMoment, string[]> = {
  imagine: [
    "M140 185 C140 158 108 145 108 110 A62 62 0 0 1 232 110 C232 145 200 158 200 185 L140 185 M147 202 H193 M153 218 H187",
    "M170 72 C194 72 199 96 181 106 C168 113 170 120 170 127 M170 142 L170 144",
    "M170 13 V27 M75 48 L86 60 M254 48 L243 60 M68 116 H84 M256 116 H272",
  ],
  build: [
    "M65 166 L127 130 L190 166 L127 202 Z M65 166 V220 L127 256 L190 220 V166 M127 202 V256",
    "M168 84 L230 48 L292 84 L230 120 Z M168 84 V138 L230 174 L292 138 V84 M230 120 V174",
    "M117 55 L140 42 L163 55 L140 68 Z M140 68 V89 M117 55 V76 L140 89 L163 76 V55 M204 226 L233 209 L262 226",
  ],
  test: [
    "M38 227 C76 227 67 176 112 173 S159 215 191 174 S223 82 286 67 M268 57 L289 65 L280 86",
    "M39 254 Q57 242 75 254 T111 254 T147 254 T183 254 T219 254 T255 254 T291 254",
    "M236 161 L251 127 L271 135 L287 167 Z M75 114 L88 88 L111 108 Z",
  ],
  improve: [
    "M100 208 A92 92 0 1 1 254 169 M242 145 L255 174 L278 156",
    "M112 110 L165 80 L218 110 L165 140 Z M112 110 V158 L165 188 L218 158 V110 M165 140 V188",
    "M70 193 L98 211 L108 182 M266 66 L279 53 M279 91 H297",
  ],
};
export function ProcessDrawing({ moment }: { moment: InventionMoment }) {
  return (
    <svg
      className={`process-drawing drawing-${moment}`}
      viewBox="0 0 340 290"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[moment].map((d) => (
        <path key={d} d={d} data-draw />
      ))}
    </svg>
  );
}
