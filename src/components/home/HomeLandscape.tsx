function SkyIllustration() {
  return (
    <g className="landscape-clouds" fill="var(--off-white)">
      <g className="landscape-cloud landscape-cloud-one">
        <path d="M0 95q0-15 20-15 12-25 34-12 23-5 28 13 22 0 22 14z" />
      </g>
      <g className="landscape-cloud landscape-cloud-two">
        <path d="M0 143q0-15 20-15 12-25 34-12 23-5 28 13 22 0 22 14z" />
      </g>
      <g className="landscape-cloud landscape-cloud-three">
        <path d="M0 55q0-12 16-12 10-20 27-10 19-4 23 11 18 0 18 11z" />
      </g>
    </g>
  );
}

export function HomeLandscape({
  variant,
}: {
  variant: "opening" | "voyage" | "closing";
}) {
  if (variant === "voyage")
    return (
      <div className="home-landscape landscape-voyage" aria-hidden="true">
        <svg
          className="voyage-sky"
          viewBox="0 0 1200 280"
          preserveAspectRatio="none"
        >
          <SkyIllustration />
        </svg>
        <svg
          className="voyage-sea"
          viewBox="0 0 1200 360"
          preserveAspectRatio="none"
        >
          <path fill="var(--cyan)" d="M0 5Q300-10 600 5T1200 0V360H0Z" />
          <path
            fill="var(--turquoise)"
            opacity="0.3"
            d="M0 140Q400 110 700 145T1200 130V360H0Z"
          />
          <g className="landscape-far-island">
            <path fill="var(--jade)" d="m1010 5 37-56 25 17 29-43 53 82z" />
            <path
              fill="var(--honeycomb)"
              d="M980 10q105-24 210 0-109 15-210 0"
            />
          </g>
          <path fill="var(--honeycomb)" d="M0 285Q95 277 156 323T310 360H0Z" />
        </svg>
      </div>
    );
  return (
    <svg
      className={`home-landscape landscape-${variant}`}
      viewBox="0 0 1200 640"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {variant === "opening" ? (
        <>
          <path
            fill="var(--ocean-sky)"
            opacity="0.18"
            d="M0 400Q300 290 600 400T1200 385V640H0Z"
          />
          <path
            fill="var(--ocean-blue)"
            opacity="0.3"
            d="M0 480Q300 390 600 460T1200 440V640H0Z"
          />
        </>
      ) : (
        <>
          <SkyIllustration />
          <path fill="var(--cyan)" d="M0 280Q300 265 600 280T1200 275V640H0Z" />
          <path
            fill="var(--turquoise)"
            opacity="0.3"
            d="M0 420Q400 390 700 425T1200 410V640H0Z"
          />
          <g className="landscape-far-island">
            <path fill="var(--jade)" d="m1010 275 37-56 25 17 29-43 53 82z" />
            <path
              fill="var(--honeycomb)"
              d="M980 280q105-24 210 0-109 15-210 0"
            />
          </g>
          <path fill="var(--honeycomb)" d="M0 565Q95 557 156 603T310 640H0Z" />
        </>
      )}
    </svg>
  );
}
