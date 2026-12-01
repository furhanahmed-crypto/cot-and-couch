import { beforeEach, describe, expect, test, vi } from "vitest";
import { addRecentlyViewedId, clearRecentlyViewed, getRecentlyViewedIds, RECENTLY_VIEWED_EVENT } from "@/lib/recently-viewed";

const KEY = "cc_recently_viewed";
let store: Record<string, string>;
const events: string[] = [];

beforeEach(() => {
  store = {};
  events.length = 0;
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
  });
  vi.stubGlobal("window", { dispatchEvent: (event: Event) => events.push(event.type) });
});

describe("recently viewed", () => {
  test("starts empty", () => {
    expect(getRecentlyViewedIds()).toEqual([]);
  });

  test("puts the newest first and does not repeat an id", () => {
    addRecentlyViewedId("a");
    addRecentlyViewedId("b");
    addRecentlyViewedId("a");
    expect(getRecentlyViewedIds()).toEqual(["a", "b"]);
  });

  test("keeps at most 16 ids", () => {
    for (let index = 0; index < 20; index += 1) addRecentlyViewedId(`id-${index}`);
    const ids = getRecentlyViewedIds();
    expect(ids).toHaveLength(16);
    expect(ids[0]).toBe("id-19");
  });

  test("treats broken or unexpected saved data as empty", () => {
    store[KEY] = "{not json";
    expect(getRecentlyViewedIds()).toEqual([]);
    store[KEY] = JSON.stringify({ id: "a" });
    expect(getRecentlyViewedIds()).toEqual([]);
    store[KEY] = JSON.stringify(["a", 3, null, "b"]);
    expect(getRecentlyViewedIds()).toEqual(["a", "b"]);
  });

  test("clear empties the list and tells the page", () => {
    addRecentlyViewedId("a");
    clearRecentlyViewed();
    expect(getRecentlyViewedIds()).toEqual([]);
    expect(events).toEqual([RECENTLY_VIEWED_EVENT, RECENTLY_VIEWED_EVENT]);
  });

  test("does not throw when storage is blocked", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    expect(getRecentlyViewedIds()).toEqual([]);
    expect(() => addRecentlyViewedId("a")).not.toThrow();
  });
});
