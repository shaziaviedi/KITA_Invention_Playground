export function NauticalArt({
  kind,
  className = "",
}: {
  kind: "chest" | "compass" | "skull" | "ship" | "flag";
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`nautical-art nautical-${kind} ${className}`}
    />
  );
}
