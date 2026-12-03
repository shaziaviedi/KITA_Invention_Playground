import { useProjectStore } from "../../state/useProjectStore";
export function Logo() {
  const navigate = useProjectStore((s) => s.navigate);
  return (
    <button
      className="brand"
      onClick={() => navigate("home")}
      aria-label="KITA home"
    >
      <span className="brand-word">
        kita<span className="brand-dot">.</span>
      </span>
      <span className="brand-tagline">The invention playground</span>
    </button>
  );
}
