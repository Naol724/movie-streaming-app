/**
 * Unit tests — TMDB helper functions (client-side).
 * These are the pure functions used across the whole UI.
 */
import { describe, it, expect } from 'vitest';
import {
  mediaTypeOf,
  titleOf,
  yearOf,
  posterUrl,
  compactTitle,
  pickTrailer,
} from '../../src/utils/tmdb.js';

describe('mediaTypeOf', () => {
  it('returns the explicit media_type when present', () => {
    expect(mediaTypeOf({ id: 1, media_type: 'tv' })).toBe('tv');
    expect(mediaTypeOf({ id: 1, media_type: 'movie' })).toBe('movie');
  });

  it('infers tv from first_air_date without release_date', () => {
    expect(mediaTypeOf({ id: 1, first_air_date: '2020-01-01' })).toBe('tv');
  });

  it('infers tv from name without title', () => {
    expect(mediaTypeOf({ id: 1, name: 'A Show' })).toBe('tv');
  });

  it('defaults to movie', () => {
    expect(mediaTypeOf({ id: 1, title: 'A Film' })).toBe('movie');
    expect(mediaTypeOf({ id: 1 })).toBe('movie');
    expect(mediaTypeOf(null)).toBe('movie');
  });
});

describe('titleOf', () => {
  it('prefers title, then name, then original_name', () => {
    expect(titleOf({ title: 'Film', name: 'Show' })).toBe('Film');
    expect(titleOf({ name: 'Show' })).toBe('Show');
    expect(titleOf({ original_name: 'Orig' })).toBe('Orig');
  });

  it('falls back to Untitled', () => {
    expect(titleOf({})).toBe('Untitled');
    expect(titleOf(null)).toBe('Untitled');
  });
});

describe('yearOf', () => {
  it('extracts the year from release_date', () => {
    expect(yearOf({ release_date: '1999-10-15' })).toBe('1999');
  });

  it('extracts the year from first_air_date', () => {
    expect(yearOf({ first_air_date: '2016-07-15' })).toBe('2016');
  });

  it('returns empty string for missing or invalid dates', () => {
    expect(yearOf({})).toBe('');
    expect(yearOf({ release_date: 'not-a-date' })).toBe('');
  });
});

describe('posterUrl', () => {
  it('builds a sized TMDB image URL', () => {
    expect(posterUrl('/abc.jpg', 'w342')).toBe('https://image.tmdb.org/t/p/w342/abc.jpg');
  });

  it('defaults to w342', () => {
    expect(posterUrl('/abc.jpg')).toContain('/w342/');
  });

  it('returns empty string for a null path', () => {
    expect(posterUrl(null)).toBe('');
    expect(posterUrl('')).toBe('');
  });
});

describe('compactTitle', () => {
  it('keeps only the fields needed for list storage', () => {
    const movie = {
      id: 550,
      media_type: 'movie',
      title: 'Fight Club',
      overview: 'A meta noir.',
      poster_path: '/p.jpg',
      backdrop_path: null,
      vote_average: 8.4,
      release_date: '1999-10-15',
      extra_field: 'dropped',
    };
    const compact = compactTitle(movie);
    expect(compact.id).toBe(550);
    expect(compact.media_type).toBe('movie');
    expect(compact.title).toBe('Fight Club');
    expect(compact.vote_average).toBe(8.4);
    expect(compact.extra_field).toBeUndefined();
  });

  it('returns null when the movie has no id', () => {
    expect(compactTitle({ title: 'No ID' })).toBeNull();
    expect(compactTitle(null)).toBeNull();
  });
});

describe('pickTrailer', () => {
  const videos = {
    results: [
      { site: 'YouTube', key: 'teaser1', type: 'Teaser',  official: true },
      { site: 'YouTube', key: 'trailer1', type: 'Trailer', official: true },
      { site: 'Vimeo',   key: 'vimeo1',  type: 'Trailer', official: true },
      { site: 'YouTube', key: 'fanmade', type: 'Trailer', official: false },
    ],
  };

  it('prefers the official Trailer', () => {
    expect(pickTrailer(videos)).toBe('trailer1');
  });

  it('falls back to any Trailer, then Teaser, then any YouTube video', () => {
    expect(pickTrailer({ results: [{ site: 'YouTube', key: 'fan', type: 'Trailer', official: false }] })).toBe('fan');
    expect(pickTrailer({ results: [{ site: 'YouTube', key: 'tz', type: 'Teaser' }] })).toBe('tz');
    expect(pickTrailer({ results: [{ site: 'YouTube', key: 'other' }] })).toBe('other');
  });

  it('returns empty string when no YouTube videos exist', () => {
    expect(pickTrailer({ results: [{ site: 'Vimeo', key: 'x' }] })).toBe('');
    expect(pickTrailer({})).toBe('');
    expect(pickTrailer(undefined)).toBe('');
  });
});
