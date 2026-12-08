export type InventionMoment = "imagine" | "build" | "test" | "improve";
const paths: Record<InventionMoment, string[]> = {
  imagine: [
    "M140 185 C140 158 108 145 108 110 A62 62 0 0 1 232 110 C232 145 200 158 200 185 L140 185 M147 202 H193 M153 218 H187",
    "M170 72 C194 72 199 96 181 106 C168 113 170 120 170 127 M170 142 L170 144",
    "M170 13 V27 M75 48 L86 60 M254 48 L243 60 M68 116 H84 M256 116 H272",
  ],
  build: [
    "M48 201 C48 158 87 135 125 157 S184 211 218 173 S260 119 292 139",
    "M77 117 C52 92 78 51 109 61 S153 112 186 86 S236 46 266 75",
    "M84 244 Q149 270 212 239 T293 218",
  ],
  test: [
    "M38 227 C76 227 67 176 112 173 S159 215 191 174 S223 82 286 67 M268 57 L289 65 L280 86",
    "M39 254 Q57 242 75 254 T111 254 T147 254 T183 254 T219 254 T255 254 T291 254",
    "M236 161 Q247 116 264 135 T287 167 M75 114 Q88 75 111 108",
  ],
  improve: [
    "M100 208 A92 92 0 1 1 254 169 M242 145 L255 174 L278 156",
    "M118 142 C118 101 148 85 174 106 S205 165 177 180 S128 176 135 155",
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
      strokeWidth="8"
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
