/** Cot storage add-on: one row per size_label; PDP shows a single "Additional storage" checkbox. */
export const ADDITIONAL_STORAGE_NAME = "Additional storage";

export function isAdditionalStorage(name: string): boolean {
  return name === ADDITIONAL_STORAGE_NAME;
}
