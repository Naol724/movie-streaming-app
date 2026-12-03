import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search, X, SlidersHorizontal, Film, Tv,
  Star, Calendar, ChevronDown, Loader2,
} from 'lucide-react';

import tmdbClient from '../../utils/axios.js';
import { posterUrl, titleOf, yearOf, mediaTypeOf } from '../../utils/tmdb.js';
import { useApp } from '../../context/AppContext.jsx';
import Header from '../../components/Header/Header.jsx';
import Footer from '../../components/Footer/Footer.jsx';

const API_KEY = '199f6a4afd9b115e1b33afd1c1c83bd3';

// ── TMDB genre list ───────────────────────────────────────────────────────────
const MOVIE_GENRES = [
  { id: 28,    name: 'Action' },     { id: 12,    name: 'Adventure' },
  { id: 16,    name: 'Animation' },  { id: 35,    name: 'Comedy' },
  { id: 80,    name: 'Crime' },      { id: 99,    name: 'Documentary' },
  { id: 18,    name: 'Drama' },      { id: 10751, name: 'Family' },
  { id: 14,    name: 'Fantasy' },    { id: 36,    name: 'History' },
  { id: 27,    name: 'Horror' },     { id: 10402, name: 'Music' },
  { id: 9648,  name: 'Mystery' },    { id: 10749, name: 'Romance' },
  { id: 878,   name: 'Sci-Fi' },     { id: 53,    name: 'Thriller' },
  { id: 10752, name: 'War' },        { id: 37,    name: 'Western' },
];

const SORT_OPTIONS = [
  { value: 'popularity.desc',     label: 'Most Popular' },
  { value: 'vote_average.desc',   label: 'Highest Rated' },
  { value: 'release_date.desc',   label: 'Newest First' },
  { value: 'release_date.asc',    label: 'Oldest First' },
  { value: 'title.asc',           label: 'Title A–Z' },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 35 }, (_, i) => CURRENT_YEAR - i);

// ── Rating badge ──────────────────────────────────────────────────────────────
function RatingBadge({ score }) {
  const color = score >= 7 ? '#22C55E' : score >= 5 ? '#F59E0B' : '#EF4444';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '2px',
      background: `${color}20`, color, border: `1px solid ${color}40`,
      padding: '1px 6px', borderRadius: '4px',
      fontSize: '0.7rem', fontWeight: 600,
    }}>
      <Star size={10} fill={color} /> {score?.toFixed(1)}
    </span>
  );
}

// ── Movie card ────────────────────────────────────────────────────────────────
function MovieCard({ movie, onNavigate, onList, inList }) {
  const title   = titleOf(movie);
  const year    = yearOf(movie);
  const type    = mediaTypeOf(movie);
  const poster  = posterUrl(movie.poster_path, 'w342');
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative', cursor: 'pointer',
        transition: 'transform 0.2s',
        transform: hovered ? 'translateY(-4px)' : 'none',
      }}
      onClick={() => onNavigate(movie)}
    >
      <div className="card" style={{ aspectRatio: '2/3', overflow: 'hidden', position: 'relative' }}>
        {poster
          ? <img src={poster} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} loading="lazy" />
          : (
            <div style={{ width: '100%', height: '100%', background: '#191922', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              {type === 'tv' ? <Tv size={32} color="#71717A" /> : <Film size={32} color="#71717A" />}
              <span style={{ fontSize: '0.7rem', color: '#71717A' }}>No Image</span>
            </div>
          )
        }
        {/* Hover overlay */}
        {hovered && (
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to top, rgba(16,16,20,0.95) 0%, transparent 50%)',
            display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '0.75rem',
            gap: '0.4rem',
          }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '3px', alignSelf: 'flex-start',
              background: type === 'tv' ? 'rgba(59,130,246,0.2)' : 'rgba(139,92,246,0.2)',
              color: type === 'tv' ? '#3B82F6' : '#8B5CF6',
              border: `1px solid ${type === 'tv' ? 'rgba(59,130,246,0.4)' : 'rgba(139,92,246,0.4)'}`,
              padding: '1px 6px', borderRadius: '3px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase',
            }}>
              {type === 'tv' ? <Tv size={9} /> : <Film size={9} />}
              {type === 'tv' ? 'TV' : 'Movie'}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); onList(movie); }}
              style={{
                width: '100%', padding: '0.4rem', background: 'rgba(139,92,246,0.9)',
                border: 'none', color: '#fff', borderRadius: '0.4rem',
                cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600,
              }}
            >
              {inList ? '✓ In My List' : '+ My List'}
            </button>
          </div>
        )}
      </div>

      <div style={{ padding: '0.5rem 0.25rem' }}>
        <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#F5F5F7', marginBottom: '0.2rem' }} className="line-clamp-2">
          {title}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.7rem', color: '#A1A1AA' }}>{year}</span>
          {movie.vote_average > 0 && <RatingBadge score={movie.vote_average} />}
        </div>
      </div>
    </div>
  );
}

// ── Skeleton grid ─────────────────────────────────────────────────────────────
function SkeletonGrid({ count = 12 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          <div className="skeleton" style={{ aspectRatio: '2/3', borderRadius: '0.6rem' }} />
          <div className="skeleton" style={{ height: '0.7rem', marginTop: '0.45rem', borderRadius: '4px', width: '80%' }} />
          <div className="skeleton" style={{ height: '0.6rem', marginTop: '0.3rem', borderRadius: '4px', width: '50%' }} />
        </div>
      ))}
    </>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function SearchPage() {
  const navigate       = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isInList, toggleMyList, toast } = useApp();

  // State
  const [query,       setQuery]       = useState(searchParams.get('q') || '');
  const [inputValue,  setInputValue]  = useState(searchParams.get('q') || '');
  const [results,     setResults]     = useState([]);
  const [loading,     setLoading]     = useState(false);
  const [page,        setPage]        = useState(1);
  const [totalPages,  setTotalPages]  = useState(0);
  const [totalResults,setTotalResults]= useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Filter state — read cat param for Movies/TV nav links
  const catParam = searchParams.get('cat') || '';
  const [mediaFilter, setMediaFilter] = useState(
    catParam === 'tv' ? 'tv' : catParam === 'movies' ? 'movie' : 'all'
  );
  const [genreFilter, setGenreFilter] = useState('');
  const [yearFilter,  setYearFilter]  = useState('');
  const [ratingFilter,setRatingFilter]= useState('');
  const [sortBy,      setSortBy]      = useState('popularity.desc');

  // Sync mediaFilter if cat param changes (e.g. user clicks Movies then TV)
  useEffect(() => {
    if (catParam === 'tv')     setMediaFilter('tv');
    else if (catParam === 'movies') setMediaFilter('movie');
  }, [catParam]);

  const debounceRef  = useRef(null);
  const inputRef     = useRef(null);

  // Determine search mode: text search vs discover
  const isTextSearch = query.trim().length > 0;

  const doSearch = useCallback(async (q, pg, filters) => {
    setLoading(true);
    try {
      let data;
      if (q.trim()) {
        // Text search
        const type = filters.mediaFilter === 'all' ? 'multi' : filters.mediaFilter;
        const { data: d } = await tmdbClient.get(
          type === 'multi' ? '/search/multi' : `/search/${type}`,
          {
            params: {
              api_key:        API_KEY,
              language:       'en-US',
              query:          q.trim(),
              page:           pg,
              include_adult:  false,
            },
          }
        );
        data = d;
        // Filter out 'person' results from multi search
        data.results = (data.results || []).filter(
          (r) => r.media_type === 'movie' || r.media_type === 'tv' || (!r.media_type && (r.title || r.name))
        );
      } else {
        // Discover mode
        const type = filters.mediaFilter === 'tv' ? 'tv' : 'movie';
        const params = {
          api_key:               API_KEY,
          language:              'en-US',
          sort_by:               filters.sortBy,
          page:                  pg,
          include_adult:         false,
          'vote_average.gte':    filters.ratingFilter || undefined,
          'vote_count.gte':      filters.ratingFilter ? 100 : undefined,
          with_genres:           filters.genreFilter || undefined,
        };
        if (filters.yearFilter) {
          if (type === 'movie') {
            params.primary_release_year = filters.yearFilter;
          } else {
            params.first_air_date_year = filters.yearFilter;
          }
        }
        const { data: d } = await tmdbClient.get(`/discover/${type}`, { params });
        data = d;
        data.results = (data.results || []).map((r) => ({ ...r, media_type: type }));
      }

      if (pg === 1) {
        setResults(data.results || []);
      } else {
        setResults((prev) => [...prev, ...(data.results || [])]);
      }
      setTotalPages(Math.min(data.total_pages || 0, 500));
      setTotalResults(data.total_results || 0);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Trigger search when filters or query change
  useEffect(() => {
    setPage(1);
    setResults([]);
    doSearch(query, 1, { mediaFilter, genreFilter, yearFilter, ratingFilter, sortBy });
  }, [query, mediaFilter, genreFilter, yearFilter, ratingFilter, sortBy, doSearch]);

  // Debounce input → query
  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setQuery(e.target.value);
      setSearchParams(e.target.value.trim() ? { q: e.target.value.trim() } : {});
    }, 350);
  };

  const clearSearch = () => {
    setInputValue('');
    setQuery('');
    setSearchParams({});
    inputRef.current?.focus();
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    doSearch(query, nextPage, { mediaFilter, genreFilter, yearFilter, ratingFilter, sortBy });
  };

  const handleNavigate = (movie) => {
    const type = mediaTypeOf(movie);
    const slug = type === 'movie' ? String(movie.id) : `tv-${movie.id}`;
    navigate(`/movies/${slug}`);
  };

  const handleList = (movie) => {
    const added = toggleMyList(movie);
    toast(added ? `Added to My List` : `Removed from My List`);
  };

  const hasActiveFilters = mediaFilter !== 'all' || genreFilter || yearFilter || ratingFilter;
  const clearAllFilters = () => {
    setMediaFilter('all');
    setGenreFilter('');
    setYearFilter('');
    setRatingFilter('');
    setSortBy('popularity.desc');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#101014', color: '#F5F5F7' }}>
      <Header />

      <div style={{ paddingTop: '72px' }}>
        <div className="page-container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>

          {/* Page title */}
          <div style={{ marginBottom: '1.25rem' }}>
            <p style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#8B5CF6', fontWeight: 600, marginBottom: '3px' }}>
              VYORA Discovery
            </p>
            <h1 style={{ fontFamily: 'Lexend, sans-serif', fontSize: 'clamp(1.25rem, 5vw, 1.75rem)', fontWeight: 700, color: '#F5F5F7', margin: 0, lineHeight: 1.2 }}>
              {catParam === 'tv' ? 'TV Shows' : catParam === 'movies' ? 'Movies' : query ? `Results for "${query}"` : 'Discover'}
            </h1>
          </div>

          {/* ── Search bar + Filters ───────────────────────────────── */}
          <div style={{ marginBottom: '1.5rem' }}>

            {/* Row 1: Search input full width */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              background: '#191922', border: '1px solid #2A2A38',
              borderRadius: '0.75rem', padding: '0.65rem 0.9rem',
              marginBottom: '0.6rem',
            }}>
              <Search size={18} color="#71717A" style={{ flexShrink: 0 }} />
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={handleInputChange}
                placeholder="Search movies, TV shows…"
                autoFocus
                style={{
                  flex: 1, background: 'none', border: 'none', outline: 'none',
                  color: '#F5F5F7', fontSize: '0.95rem', fontFamily: 'inherit', minWidth: 0,
                }}
              />
              {inputValue && (
                <button onClick={clearSearch} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#71717A', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Row 2: Filter toggle + active chips */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => setFiltersOpen((o) => !o)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                  background: filtersOpen || hasActiveFilters ? 'rgba(139,92,246,0.15)' : '#191922',
                  border: `1px solid ${filtersOpen || hasActiveFilters ? 'rgba(139,92,246,0.5)' : '#2A2A38'}`,
                  color: filtersOpen || hasActiveFilters ? '#8B5CF6' : '#A1A1AA',
                  padding: '0.45rem 0.9rem', borderRadius: '2rem',
                  cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600,
                  transition: 'all 0.15s', flexShrink: 0,
                }}
              >
                <SlidersHorizontal size={14} />
                Filters
                {hasActiveFilters && (
                  <span style={{
                    background: '#8B5CF6', color: '#fff',
                    borderRadius: '50%', width: '17px', height: '17px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.6rem', fontWeight: 700, lineHeight: 1,
                  }}>
                    {[mediaFilter !== 'all', !!genreFilter, !!yearFilter, !!ratingFilter].filter(Boolean).length}
                  </span>
                )}
              </button>

              {/* Active filter chips */}
              {mediaFilter !== 'all' && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.35)', color: '#A78BFA', padding: '3px 10px', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: 500 }}>
                  {mediaFilter === 'tv' ? 'TV Shows' : 'Movies'}
                  <button onClick={() => setMediaFilter('all')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#A78BFA', display: 'flex', padding: 0, marginLeft: '2px' }}><X size={11} /></button>
                </span>
              )}
              {genreFilter && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.35)', color: '#A78BFA', padding: '3px 10px', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: 500 }}>
                  {MOVIE_GENRES.find((g) => String(g.id) === String(genreFilter))?.name || 'Genre'}
                  <button onClick={() => setGenreFilter('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#A78BFA', display: 'flex', padding: 0, marginLeft: '2px' }}><X size={11} /></button>
                </span>
              )}
              {yearFilter && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.35)', color: '#A78BFA', padding: '3px 10px', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: 500 }}>
                  {yearFilter}
                  <button onClick={() => setYearFilter('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#A78BFA', display: 'flex', padding: 0, marginLeft: '2px' }}><X size={11} /></button>
                </span>
              )}
              {ratingFilter && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.35)', color: '#A78BFA', padding: '3px 10px', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: 500 }}>
                  ⭐ {ratingFilter}+
                  <button onClick={() => setRatingFilter('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#A78BFA', display: 'flex', padding: 0, marginLeft: '2px' }}><X size={11} /></button>
                </span>
              )}
              {hasActiveFilters && (
                <button onClick={clearAllFilters} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#71717A', fontSize: '0.75rem', fontFamily: 'inherit', padding: '3px 6px', textDecoration: 'underline', textUnderlineOffset: '2px' }}>
                  Clear all
                </button>
              )}
            </div>

            {/* ── Filter panel (expandable) ─────────────────────────── */}
            {filtersOpen && (
              <div className="card animate-fade-up" style={{ padding: '1.1rem', marginTop: '0.75rem', border: '1px solid rgba(139,92,246,0.3)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.9rem' }}>

                  {/* Media type */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.68rem', color: '#71717A', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem', fontWeight: 600 }}>
                      Type
                    </label>
                    <div style={{ display: 'flex', gap: '0.35rem' }}>
                      {['all', 'movie', 'tv'].map((t) => (
                        <button
                          key={t}
                          onClick={() => setMediaFilter(t)}
                          style={{
                            flex: 1, padding: '0.4rem 0.3rem',
                            background: mediaFilter === t ? 'rgba(139,92,246,0.2)' : '#22222E',
                            border: `1px solid ${mediaFilter === t ? 'rgba(139,92,246,0.5)' : '#2A2A38'}`,
                            color: mediaFilter === t ? '#8B5CF6' : '#A1A1AA',
                            borderRadius: '0.4rem', cursor: 'pointer', fontSize: '0.72rem',
                            fontWeight: mediaFilter === t ? 600 : 400, textTransform: 'capitalize',
                            fontFamily: 'inherit',
                          }}
                        >
                          {t === 'all' ? 'All' : t === 'tv' ? 'TV' : 'Movies'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sort */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.68rem', color: '#71717A', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem', fontWeight: 600 }}>
                      Sort By
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      style={{
                        width: '100%', padding: '0.42rem 0.6rem',
                        background: '#22222E', border: '1px solid #2A2A38',
                        color: '#F5F5F7', borderRadius: '0.4rem',
                        fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'inherit',
                      }}
                    >
                      {SORT_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Genre */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.68rem', color: '#71717A', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem', fontWeight: 600 }}>
                      Genre
                    </label>
                    <select
                      value={genreFilter}
                      onChange={(e) => setGenreFilter(e.target.value)}
                      style={{
                        width: '100%', padding: '0.42rem 0.6rem',
                        background: '#22222E', border: '1px solid #2A2A38',
                        color: '#F5F5F7', borderRadius: '0.4rem',
                        fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'inherit',
                      }}
                    >
                      <option value="">Any Genre</option>
                      {MOVIE_GENRES.map((g) => (
                        <option key={g.id} value={g.id}>{g.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Year */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.68rem', color: '#71717A', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem', fontWeight: 600 }}>
                      Year
                    </label>
                    <select
                      value={yearFilter}
                      onChange={(e) => setYearFilter(e.target.value)}
                      style={{
                        width: '100%', padding: '0.42rem 0.6rem',
                        background: '#22222E', border: '1px solid #2A2A38',
                        color: '#F5F5F7', borderRadius: '0.4rem',
                        fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'inherit',
                      }}
                    >
                      <option value="">Any Year</option>
                      {YEAR_OPTIONS.map((y) => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>

                  {/* Min rating — full width */}
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '0.68rem', color: '#71717A', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem', fontWeight: 600 }}>
                      Min Rating
                    </label>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      {[4, 5, 6, 7, 8, 9].map((r) => (
                        <button
                          key={r}
                          onClick={() => setRatingFilter(ratingFilter === String(r) ? '' : String(r))}
                          style={{
                            padding: '0.35rem 0.75rem',
                            background: ratingFilter === String(r) ? 'rgba(245,158,11,0.2)' : '#22222E',
                            border: `1px solid ${ratingFilter === String(r) ? 'rgba(245,158,11,0.5)' : '#2A2A38'}`,
                            color: ratingFilter === String(r) ? '#F59E0B' : '#A1A1AA',
                            borderRadius: '2rem', cursor: 'pointer', fontSize: '0.72rem',
                            fontWeight: ratingFilter === String(r) ? 600 : 400,
                            fontFamily: 'inherit', transition: 'all 0.15s',
                          }}
                        >
                          ⭐ {r}+
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── Results header ──────────────────────────────────────── */}
          {!loading && totalResults > 0 && (
            <p style={{ fontSize: '0.85rem', color: '#71717A', marginBottom: '1.25rem' }}>
              {totalResults.toLocaleString()} result{totalResults !== 1 ? 's' : ''}
              {query && <> for <span style={{ color: '#A1A1AA' }}>"{query}"</span></>}
            </p>
          )}

          {/* ── Grid ────────────────────────────────────────────────── */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(140px, calc(50% - 0.5rem)), 1fr))',
            gap: '0.875rem',
          }}>
            {loading && page === 1
              ? <SkeletonGrid count={18} />
              : results.map((movie) => (
                <MovieCard
                  key={`${movie.media_type || 'movie'}-${movie.id}`}
                  movie={movie}
                  onNavigate={handleNavigate}
                  onList={handleList}
                  inList={isInList(movie)}
                />
              ))
            }
          </div>

          {/* ── Empty state ─────────────────────────────────────────── */}
          {!loading && results.length === 0 && (
            <div style={{ textAlign: 'center', padding: '5rem 1rem', color: '#71717A' }}>
              <Search size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <h2 style={{ fontSize: '1.25rem', fontFamily: 'Lexend, sans-serif', color: '#A1A1AA', marginBottom: '0.5rem' }}>
                {query ? 'No results found' : 'Discover something new'}
              </h2>
              <p style={{ fontSize: '0.9rem' }}>
                {query
                  ? `Try different keywords or adjust your filters`
                  : `Use the search bar above, or browse by genre`}
              </p>
              {hasActiveFilters && (
                <button onClick={clearAllFilters} className="btn btn-secondary" style={{ marginTop: '1.5rem' }}>
                  Clear Filters
                </button>
              )}
            </div>
          )}

          {/* ── Load more ───────────────────────────────────────────── */}
          {!loading && results.length > 0 && page < totalPages && (
            <div style={{ textAlign: 'center', marginTop: '3rem' }}>
              <button
                onClick={handleLoadMore}
                className="btn btn-secondary btn-lg"
                style={{ minWidth: '180px' }}
              >
                Load More
              </button>
            </div>
          )}

          {/* Load more spinner */}
          {loading && page > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
              <Loader2 size={28} color="#8B5CF6" style={{ animation: 'spin 1s linear infinite' }} />
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
