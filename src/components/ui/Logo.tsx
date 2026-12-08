import { useProjectStore } from "../../state/useProjectStore";
export function LogoMark({
  className = "brand-mark",
  size = 44,
  label = "",
}: {
  className?: string;
  size?: number;
  label?: string;
}) {
  return (
    <img
      className={className}
      src="/kita-mark.svg"
      alt={label}
      width={size}
      height={size}
    />
  );
}
export function Logo() {
  const navigate = useProjectStore((s) => s.navigate);
  return (
    <button
      className="brand"
      onClick={() => navigate("home")}
      aria-label="KITA home"
    >
      <span className="brand-signature">
        <LogoMark />
        <span className="brand-word">KITA</span>
      </span>
      <span className="brand-tagline">The invention playground</span>
    </button>
  );
}
