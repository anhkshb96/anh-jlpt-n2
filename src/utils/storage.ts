import { ReadingItem, ReadingResult } from '../types/reading';

const STORAGE_KEY = 'jlpt-n2-results';

/**
 * Saves a reading result to localStorage.
 * Replaces any existing result for the same readingItemId (keeps latest).
 */
export function saveResult(result: ReadingResult): void {
  try {
    const existing = loadResults();
    const filtered = existing.filter((r) => r.readingItemId !== result.readingItemId);
    const updated = [result, ...filtered];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn('Failed to save result to localStorage:', err);
  }
}

/**
 * Loads all reading results from localStorage.
 */
export function loadResults(): ReadingResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as ReadingResult[];
  } catch (err) {
    console.warn('Failed to load results from localStorage:', err);
    return [];
  }
}

/**
 * Loads the result for a specific reading item.
 */
export function loadResultForItem(readingItemId: string): ReadingResult | null {
  const all = loadResults();
  return all.find((r) => r.readingItemId === readingItemId) ?? null;
}

/**
 * Clears all results from localStorage.
 */
export function clearResults(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn('Failed to clear results from localStorage:', err);
  }
}

// ─── Custom Reading Items ────────────────────────────────────────────────────

const CUSTOM_ITEMS_KEY = 'jlpt-n2-custom-items';

/**
 * Saves a custom reading item. Replaces any existing item with the same id.
 */
export function saveCustomItem(item: ReadingItem): void {
  try {
    const existing = loadCustomItems();
    const filtered = existing.filter((i) => i.id !== item.id);
    localStorage.setItem(CUSTOM_ITEMS_KEY, JSON.stringify([...filtered, item]));
  } catch (err) {
    console.warn('Failed to save custom item:', err);
  }
}

/**
 * Loads all custom reading items from localStorage.
 */
export function loadCustomItems(): ReadingItem[] {
  try {
    const raw = localStorage.getItem(CUSTOM_ITEMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as ReadingItem[];
  } catch (err) {
    console.warn('Failed to load custom items:', err);
    return [];
  }
}

/**
 * Deletes a custom reading item by id.
 */
export function deleteCustomItem(id: string): void {
  try {
    const existing = loadCustomItems();
    localStorage.setItem(CUSTOM_ITEMS_KEY, JSON.stringify(existing.filter((i) => i.id !== id)));
  } catch (err) {
    console.warn('Failed to delete custom item:', err);
  }
}
