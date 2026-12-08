import { useEffect, useId, useRef } from "react";

function shoreline(height: number, phase: number) {
  return `M-20 ${height} C70 ${height - 18 + phase} 110 ${height + 20} 190 ${height + 5} S310 ${height - 23 - phase} 390 ${height - 2} S510 ${height + 22 + phase} 590 ${height + 4} S690 ${height - 18} 740 ${height} V280 H-20Z`;
}

export function ShorelineTitle({ reduced }: { reduced: boolean }) {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const element = svg.current;
    if (!element || reduced) return;
    let visible = false;
    const update = () => {
      if (visible && !document.hidden) element.unpauseAnimations();
      else element.pauseAnimations();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    element.pauseAnimations();
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [reduced]);
  return (
    <>
      <span className="sr-only">KITA</span>
      <svg
        ref={svg}
        className="shoreline-title"
        viewBox="0 0 720 270"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <clipPath id={`${id}-letters`}>
            <text
              x="6"
              y="235"
              fontSize="280"
              fontWeight="700"
              textLength="708"
              lengthAdjust="spacingAndGlyphs"
            >
              KITA
            </text>
          </clipPath>
          <pattern
            id={`${id}-sand`}
            width="23"
            height="19"
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx="4"
              cy="5"
              r="0.85"
              fill="var(--dark-oak)"
              opacity="0.18"
            />
            <circle
              cx="17"
              cy="13"
              r="0.6"
              fill="var(--off-white)"
              opacity="0.6"
            />
          </pattern>
        </defs>
        <g id={`${id}-art`} clipPath={`url(#${id}-letters)`}>
          <path fill="var(--honeycomb)" d="M0 0H720V270H0Z" />
          <path fill={`url(#${id}-sand)`} d="M0 0H720V270H0Z" />
          {[
            { color: "ocean-sky", height: 164 },
            { color: "cyan", height: 171 },
            { color: "turquoise", height: 184 },
            { color: "ocean-blue", height: 207 },
          ].map(({ color, height }) => (
            <path key={color} fill={`var(--${color})`} d={shoreline(height, 0)}>
              {!reduced && (
                <animate
                  attributeName="d"
                  dur="14s"
                  repeatCount="indefinite"
                  values={`${shoreline(height, 0)};${shoreline(height - 15, 10)};${shoreline(height + 7, -7)};${shoreline(height, 0)}`}
                  keyTimes="0;0.4;0.75;1"
                  calcMode="spline"
                  keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"
                />
              )}
            </path>
          ))}
        </g>
      </svg>
      <svg
        className="shoreline-title shoreline-title-occlusion"
        viewBox="0 0 720 270"
        aria-hidden="true"
        focusable="false"
      >
        {/* Reuse the same animated lettering above the rear parts, leaving the foreground crossing open. */}
        <use href={`#${id}-art`} />
      </svg>
    </>
  );
}
