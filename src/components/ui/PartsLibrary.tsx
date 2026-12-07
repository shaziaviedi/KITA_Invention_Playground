import { useState } from "react";
import { Anchor, Plus, Search } from "lucide-react";
import { PARTS } from "../../parts/catalog";
import type { PartCategory } from "../../state/types";
import { useProjectStore } from "../../state/useProjectStore";
import { EDITOR } from "../../editor/config";
import { PartThumbnail } from "./PartThumbnail";

const categories: PartCategory[] = [
  "All parts",
  "Structure",
  "Motion",
  "Cargo",
  "Shapes",
];
export function PartsLibrary() {
  const [category, setCategory] = useState<PartCategory>("All parts");
  const [query, setQuery] = useState("");
  const beginPlacement = useProjectStore((s) => s.beginPlacement);
  const pending = useProjectStore((s) => s.placementKind);
  const count = useProjectStore((s) => s.project.parts.length);
  const filtered = PARTS.filter(
    (part) =>
      (category === "All parts" || part.category === category) &&
      `${part.name} ${part.description}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <aside className="parts-library" aria-labelledby="parts-heading">
      <h2 id="parts-heading">
        <Anchor size={20} aria-hidden="true" /> Parts
      </h2>
      <div className="search-field">
        <Search size={16} />
        <input
          aria-label="Find a part"
          placeholder="Find a part"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <label className="library-filter">
        <span>Show</span>
        <select
          aria-label="Part category"
          value={category}
          onChange={(event) => setCategory(event.target.value as PartCategory)}
        >
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <div className="part-grid">
        {filtered.map((part) => (
          <button
            className={`part-card ${pending === part.kind ? "chosen" : ""}`}
            key={part.kind}
            draggable={count < EDITOR.maxParts}
            disabled={count >= EDITOR.maxParts}
            onClick={() => beginPlacement(part.kind)}
            aria-label={`Choose ${part.name}`}
            aria-pressed={pending === part.kind}
            onDragStart={(event) => {
              event.dataTransfer.setData(EDITOR.dragMime, part.kind);
              event.dataTransfer.effectAllowed = "copy";
              beginPlacement(part.kind);
            }}
          >
            <PartThumbnail kind={part.kind} />
            <span className="part-card-label">
              {part.name}
              <Plus size={14} />
            </span>
            <span className="part-description">{part.description}</span>
            <span className="part-meta">
              {Math.round(part.mass * 1000)} g ·{" "}
              {(part.volume * 1000).toFixed(2)} L
            </span>
          </button>
        ))}
      </div>
      {!filtered.length && <p className="empty-search">No matching parts</p>}
      {count >= EDITOR.maxParts && (
        <p className="capacity-message">
          Your workspace is full. Remove a piece to add another.
        </p>
      )}
    </aside>
  );
}
