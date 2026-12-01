// "Recently viewed" products, kept in this browser's localStorage as a list of product ids.
// Newest first. Only ids are stored; the product cards are loaded fresh from the server.

const STORAGE_KEY = "cc_recently_viewed";
const MAX_IDS = 16;

/** Fired on `window` when the list changes, so a visible "Recently viewed" section can update. */
export const RECENTLY_VIEWED_EVENT = "recently-viewed-change";

export function getRecentlyViewedIds(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    // Anything unexpected in storage (edited by hand, old format) is treated as empty.
    if (!Array.isArray(saved)) return [];
    return saved.filter((id) => typeof id === "string");
  } catch {
    // Storage blocked (private mode, disabled cookies) or invalid JSON.
    return [];
  }
}

function saveIds(ids: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    window.dispatchEvent(new Event(RECENTLY_VIEWED_EVENT));
  } catch {
    // Storage full or blocked: skip silently, this list is only a convenience.
  }
}

/** Moves the product to the front of the list. */
export function addRecentlyViewedId(productId: string) {
  const others = getRecentlyViewedIds().filter((id) => id !== productId);
  saveIds([productId, ...others].slice(0, MAX_IDS));
}

export function clearRecentlyViewed() {
  saveIds([]);
}
