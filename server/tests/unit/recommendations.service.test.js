import { describe, it, expect } from 'vitest';
import { mergeRecommendations, buildSeenIds } from '../../src/modules/recommendations/recommendations.service.js';

describe('mergeRecommendations', () => {
  const page1 = { results: [{ id: 1, title: 'A' }, { id: 2, title: 'B' }, { id: 3, title: 'C' }] };
  const page2 = { results: [{ id: 2, title: 'B' }, { id: 4, title: 'D' }, { id: 5, title: 'E' }] };

  it('merges pages and removes duplicates', () => {
    const out = mergeRecommendations([page1, page2], new Set());
    const ids = out.map((m) => m.id);
    expect(ids).toEqual([1, 2, 3, 4, 5]);
  });

  it('excludes seen ids', () => {
    const out = mergeRecommendations([page1, page2], new Set([1, 3]));
    const ids = out.map((m) => m.id);
    expect(ids).toEqual([2, 4, 5]);
  });

  it('respects the limit', () => {
    const out = mergeRecommendations([page1, page2], new Set(), 3);
    expect(out).toHaveLength(3);
  });

  it('handles empty pages', () => {
    expect(mergeRecommendations([], new Set())).toEqual([]);
    expect(mergeRecommendations([{}, { results: [] }], new Set())).toEqual([]);
  });

  it('skips items without an id', () => {
    const page = { results: [{ title: 'no id' }, { id: 9, title: 'ok' }] };
    const out = mergeRecommendations([page], new Set());
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe(9);
  });
});

describe('buildSeenIds', () => {
  it('unions tmdbIds from all three signal sets', () => {
    const seen = buildSeenIds(
      [{ tmdbId: 550 }, { tmdbId: 27205 }],
      [{ tmdbId: 550 }, { tmdbId: 603 }],
      [{ tmdbId: 13 }]
    );
    expect(seen.has(550)).toBe(true);
    expect(seen.has(27205)).toBe(true);
    expect(seen.has(603)).toBe(true);
    expect(seen.has(13)).toBe(true);
    expect(seen.size).toBe(4);
  });

  it('ignores malformed ids', () => {
    const seen = buildSeenIds([{ tmdbId: 1 }], [{ tmdbId: null }], [{ tmdbId: undefined }]);
    expect(seen.has(1)).toBe(true);
    expect(seen.size).toBe(1);
  });
});
