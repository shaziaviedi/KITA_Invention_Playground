import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ShorelineTitle } from "./ShorelineTitle";

describe("layered shoreline lettering", () => {
  it("shares one animated drawing between the rear and front lettering layers", () => {
    const markup = renderToStaticMarkup(<ShorelineTitle reduced={false} />);
    const drawingId = markup.match(/<g id="([^"]+-art)"/)?.[1];
    expect(drawingId).toBeTruthy();
    expect(markup).toContain(`href="#${drawingId}"`);
    expect(markup.match(/<animate /g)).toHaveLength(4);
    expect(markup.match(/class="sr-only"/g)).toHaveLength(1);
  });
  it("keeps both layers static when motion is reduced", () => {
    const markup = renderToStaticMarkup(<ShorelineTitle reduced />);
    expect(markup).not.toContain("<animate");
    expect(markup).toContain("<use ");
  });
});
