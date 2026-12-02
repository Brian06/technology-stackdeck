import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readJSON, writeJSON, STUDY_KEY } from '../../src/lib/storage';

/** Minimal in-memory Storage so the helpers can run in Node. */
function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (k) => data.get(k) ?? null,
    key: (i) => [...data.keys()][i] ?? null,
    removeItem: (k) => void data.delete(k),
    setItem: (k, v) => void data.set(k, String(v)),
  };
}

/** Storage that throws on every access, like Safari private mode or blocked site data. */
const blockedStorage = {
  getItem: () => {
    throw new DOMException('denied', 'SecurityError');
  },
  setItem: () => {
    throw new DOMException('quota', 'QuotaExceededError');
  },
} as unknown as Storage;

describe('storage helpers', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage());
  });

  it('round-trips JSON values', () => {
    writeJSON(STUDY_KEY, [true, false, true]);
    expect(readJSON<boolean[]>(STUDY_KEY, [])).toEqual([true, false, true]);
  });

  it('returns the fallback when the key is missing', () => {
    expect(readJSON('dotstack:missing', 'fallback')).toBe('fallback');
  });

  it('returns the fallback when the stored value is not valid JSON', () => {
    localStorage.setItem(STUDY_KEY, '{not json');
    expect(readJSON(STUDY_KEY, null)).toBeNull();
  });

  it('never throws when storage is blocked', () => {
    vi.stubGlobal('localStorage', blockedStorage);
    expect(() => writeJSON(STUDY_KEY, [true])).not.toThrow();
    expect(readJSON(STUDY_KEY, 'fallback')).toBe('fallback');
  });

  it('never throws when localStorage does not exist at all', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(() => writeJSON(STUDY_KEY, [true])).not.toThrow();
    expect(readJSON(STUDY_KEY, 42)).toBe(42);
  });

  it('uses a namespaced key for the study list', () => {
    expect(STUDY_KEY).toBe('dotstack:study');
  });
});
