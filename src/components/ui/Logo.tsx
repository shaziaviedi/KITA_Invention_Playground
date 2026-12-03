import { useProjectStore } from "../../state/useProjectStore";
export function Logo() {
  const navigate = useProjectStore((s) => s.navigate);
  return (
    <button
      className="brand"
      onClick={() => navigate("home")}
      aria-label="KITA home"
    >
      <span className="brand-signature">
        <img
          className="brand-mark"
          src="/kita-mark.svg"
          alt=""
          width="44"
          height="44"
        />
        <span className="brand-word">KITA</span>
      </span>
      <span className="brand-tagline">The invention playground</span>
    </button>
  );
}
