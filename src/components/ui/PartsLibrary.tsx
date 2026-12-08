import { SelectControl } from "./SelectControl";
import { useEffect, useRef, useState } from "react";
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
  const gesture = useRef<{
    x: number;
    y: number;
    pointerId: number;
    active: boolean;
  } | null>(null);
  const suppressClick = useRef(false);
  const dragGhost = useRef<HTMLDivElement>(null);
  const cursor = useRef({ x: 0, y: 0 });
  const [category, setCategory] = useState<PartCategory>("All parts");
  const [query, setQuery] = useState("");
  const beginPlacement = useProjectStore((s) => s.beginPlacement);
  const pending = useProjectStore((s) => s.placementKind);
  const dragging = useProjectStore((s) => s.libraryDragging);
  const hasPreview = useProjectStore((s) => !!s.placementFeedback);
  useEffect(() => {
    if (dragGhost.current)
      dragGhost.current.style.transform = `translate(${cursor.current.x - 44}px, ${cursor.current.y - 32}px)`;
  }, [dragging, hasPreview]);
  const endLibraryDrag = useProjectStore((s) => s.endLibraryDrag);
  const count = useProjectStore((s) => s.project.parts.length);
  const filtered = PARTS.filter(
    (part) =>
      (category === "All parts" || part.category === category) &&
      `${part.name} ${part.description}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <aside
      className="parts-library"
      data-tour-target="parts"
      aria-labelledby="parts-heading"
    >
      <h2 id="parts-heading">
        <Anchor size={20} aria-hidden="true" /> Parts
      </h2>
      <p className="library-intro">Drag a piece into Build, or choose one</p>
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
        <SelectControl
          aria-label="Part category"
          value={category}
          onChange={(event) => setCategory(event.target.value as PartCategory)}
        >
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </SelectControl>
      </label>
      {dragging && pending && !hasPreview && (
        <div
          className="library-drag-preview"
          ref={dragGhost}
          aria-hidden="true"
        >
          <PartThumbnail kind={pending} />
        </div>
      )}
      <div className="part-grid">
        {filtered.map((part) => (
          <button
            className={`part-card ${pending === part.kind ? "chosen" : ""}`}
            key={part.kind}
            draggable={false}
            disabled={count >= EDITOR.maxParts}
            onClick={(event) => {
              if (suppressClick.current && event.detail > 0) {
                suppressClick.current = false;
                return;
              }
              beginPlacement(part.kind);
            }}
            aria-label={`Choose ${part.name}`}
            aria-pressed={pending === part.kind}
            onPointerDown={(event) => {
              if (event.pointerType !== "mouse" || event.button !== 0) return;
              suppressClick.current = false;
              gesture.current = {
                x: event.clientX,
                y: event.clientY,
                pointerId: event.pointerId,
                active: false,
              };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              cursor.current = { x: event.clientX, y: event.clientY };
              if (dragGhost.current)
                dragGhost.current.style.transform = `translate(${event.clientX - 44}px, ${event.clientY - 32}px)`;
              const current = gesture.current;
              if (!current || current.pointerId !== event.pointerId) return;
              if (
                !current.active &&
                Math.hypot(
                  event.clientX - current.x,
                  event.clientY - current.y,
                ) >= EDITOR.dragThreshold
              ) {
                current.active = true;
                suppressClick.current = true;
                beginPlacement(part.kind, true);
              }
            }}
            onPointerUp={() => {
              gesture.current = null;
            }}
            onPointerCancel={() => {
              gesture.current = null;
              endLibraryDrag();
            }}
            onLostPointerCapture={() => {
              if (gesture.current?.active) endLibraryDrag();
              gesture.current = null;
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
