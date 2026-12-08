export function HomeLandscape({ variant }: { variant: "voyage" | "test" }) {
  return (
    <svg
      className={`home-landscape landscape-${variant}`}
      viewBox="0 0 1200 640"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <g className="landscape-clouds" fill="var(--slate)">
        <path d="M50 224q0-22 27-22 12-36 42-18 30-7 38 20 29 0 29 20z" />
        <path d="M865 173q5-25 32-20 11-40 46-20 30-5 32 22 30-2 35 18z" />
      </g>
      <path
        fill="var(--lazuli)"
        d="M0 376Q175 344 355 368T736 362T1200 370V640H0Z"
      />
      <g className="landscape-far-island">
        <path
          fill="var(--slate)"
          d="M760 373 803 316 831 327 866 268 905 317 923 312 972 373Z"
        />
        <path
          fill="var(--jade)"
          d="m800 353 31-26 35-59 39 49 18-5 19 30-53-9-32 23z"
        />
        <path fill="var(--honeycomb)" d="M741 375q120-31 249 0-124 21-249 0" />
      </g>
      <path
        fill="var(--ocean)"
        d="M0 448Q202 415 440 451T850 436T1200 448V640H0Z"
      />
      <g className="landscape-coast">
        <path fill="var(--honeycomb)" d="M0 511Q103 484 192 539T403 640H0Z" />
        <path fill="var(--jade)" d="M0 523Q95 510 169 556T330 640H0Z" />
        <path fill="var(--dark-oak)" d="m91 578 18-178 10 2-8 186z" />
        <path
          fill="var(--jade)"
          d="m114 404-65-27-38 17 57 2-34 28 52-8 28-9 40 27 42-2-37-23 47-10-40-19z"
        />
        <path fill="var(--peach)" d="m1063 640 23-58 20 29 19-62 24 91z" />
        <path fill="var(--slate)" d="m1090 640 55-92 55 20v72z" />
      </g>
    </svg>
  );
}
