import { beforeEach, describe, expect, it, vi } from "vitest";
beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("localStorage", {
    getItem: () => null,
    setItem: () => undefined,
  });
});
describe("browser view navigation", () => {
  it("loads shared view links and follows browser Back without starting a test", async () => {
    const listeners = new Map<string, () => void>();
    const browser = {
      location: { hash: "#/build" },
      history: {
        pushState: vi.fn((_state, _title, hash) => {
          browser.location.hash = hash;
        }),
      },
      addEventListener: (name: string, callback: () => void) =>
        listeners.set(name, callback),
      removeEventListener: (name: string) => listeners.delete(name),
    };
    vi.stubGlobal("window", browser);
    const { connectBrowserNavigation, viewFromHash } =
      await import("./browserNavigation");
    const { useProjectStore: store } = await import("./useProjectStore");
    const disconnect = connectBrowserNavigation();
    expect(store.getState().view).toBe("build");
    store.getState().navigate("test");
    expect(browser.location.hash).toBe("#/test");
    expect(store.getState().tests).toEqual([]);
    browser.location.hash = "#/build";
    listeners.get("popstate")!();
    expect(store.getState().view).toBe("build");
    expect(browser.history.pushState).toHaveBeenCalledTimes(1);
    browser.location.hash = "#main-content";
    listeners.get("hashchange")!();
    expect(store.getState().view).toBe("build");
    expect(viewFromHash("#how-it-works")).toBe("home");
    browser.location.hash = "#how-it-works";
    listeners.get("popstate")!();
    expect(store.getState().view).toBe("home");
    expect(browser.history.pushState).toHaveBeenCalledTimes(1);
    disconnect();
    expect(listeners.size).toBe(0);
    vi.unstubAllGlobals();
  });
});
