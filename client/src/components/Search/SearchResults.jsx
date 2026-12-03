import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Film, Tv, Star, SearchX } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { posterUrl, searchMulti, titleOf, yearOf, mediaTypeOf } from '../../utils/tmdb.js';

export default function SearchResults() {
  const { searchQuery, setSearchQuery, openMovie, isInList, toggleMyList, toast } = useApp();
  const navigate = useNavigate();

  const [results, setResults] = useState([]);
  const [status,   setStatus]  = useState('loading');

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    searchMulti(searchQuery)
      .then((items) => {
        if (cancelled) return;
        setResults(items);
        setStatus(items.length ? 'ready' : 'empty');
      })
      .catch(() => { if (!cancelled) setStatus('error'); });
    return () => { cancelled = true; };
  }, [searchQuery]);

  const openDetail = (movie) => {
    const type = mediaTypeOf(movie);
    const slug = type === 'movie' ? String(movie.id) : `tv-${movie.id}`;
    navigate(`/movies/${slug}`);
  };

  return (
    <section className="search-page">
      {/* Bar */}
      <div className="search-page-bar">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#8B5CF6', fontWeight: 600, marginBottom: '4px' }}>
              VYORA Search
            </p>
            <h1 style={{ fontFamily: 'Lexend, sans-serif', fontSize: '1.4rem', fontWeight: 600, color: '#F5F5F7', margin: 0 }}>
              {searchQuery ? <>Results for “{searchQuery}”</> : 'Discover'}
            </h1>
          </div>
          <button
            onClick={() => { setSearchQuery(''); navigate('/'); }}
            className="btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}
          >
            <ArrowLeft size={15} /> Back to Home
          </button>
        </div>
      </div>

      <div className="search-page-results">
        {status === 'loading' && (
          <div className="search-grid">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i}>
                <div className="skeleton" style={{ aspectRatio: '2/3', borderRadius: '10px' }} />
                <div className="skeleton" style={{ height: '0.8rem', width: '80%', marginTop: '0.5rem', borderRadius: '4px' }} />
              </div>
            ))}
          </div>
        )}

        {status === 'error' && (
          <p className="search-page-status">Search is unavailable right now. Check your connection and try again.</p>
        )}

        {status === 'empty' && (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#71717A' }}>
            <SearchX size={44} style={{ margin: '0 auto 1rem', opacity: 0.4 }} />
            <p style={{ fontSize: '1rem', color: '#A1A1AA', fontWeight: 600 }}>No movies or shows matched “{searchQuery}”</p>
            <p style={{ fontSize: '0.85rem', marginTop: '4px' }}>Try different keywords or fewer filters</p>
          </div>
        )}

        {status === 'ready' && (
          <div className="search-grid">
            {results.map((movie) => (
              <div key={`${movie.media_type}-${movie.id}`} className="search-card" onClick={() => openDetail(movie)}>
                {posterUrl(movie.poster_path, 'w342')
                  ? <img src={posterUrl(movie.poster_path, 'w342')} alt={titleOf(movie)} className="search-card-poster" loading="lazy" />
                  : (
                    <div className="search-card-fallback">
                      {movie.media_type === 'tv' ? <Tv size={30} /> : <Film size={30} />}
                    </div>
                  )
                }
                <div className="search-card-info">
                  <p className="search-card-title">{titleOf(movie)}</p>
                  <div className="search-card-meta">
                    <span className="search-card-year">
                      {movie.media_type === 'tv' ? 'TV' : 'Movie'}
                      {yearOf(movie) ? ` · ${yearOf(movie)}` : ''}
                    </span>
                    {movie.vote_average > 0 && (
                      <span className="search-card-rating">
                        <Star size={10} fill="#F59E0B" color="#F59E0B" /> {movie.vote_average.toFixed(1)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
