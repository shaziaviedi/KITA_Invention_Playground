import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";

export function SelectControl(props: ComponentProps<"select">) {
  return (
    <span className="select-control">
      <select {...props} />
      <ChevronDown size={18} aria-hidden="true" />
    </span>
  );
}
