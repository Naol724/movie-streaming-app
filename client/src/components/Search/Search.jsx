import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search as SearchIcon, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { posterUrl, searchMulti, titleOf, yearOf } from '../../utils/tmdb.js';
import { t } from '../../utils/i18n.js';

export default function SearchBar() {
  const { language, searchQuery, setSearchQuery, openMovie, toast } = useApp();
  const navigate = useNavigate();

  const [term,       setTerm]       = useState(searchQuery);
  const [results,    setResults]    = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [showDrop,   setShowDrop]   = useState(false);
  const [focused,    setFocused]    = useState(false);
  const [expanded,   setExpanded]   = useState(false);

  const inputRef      = useRef(null);
  const containerRef  = useRef(null);
  const isCompact     = window.innerWidth < 640;

  // Keep term in sync with context (e.g. when cleared externally)
  useEffect(() => { setTerm(searchQuery); }, [searchQuery]);

  // Debounced autocomplete
  useEffect(() => {
    const q = term.trim();
    if (q.length < 2) { setResults([]); setShowDrop(false); return; }

    let cancelled = false;
    setLoading(true);
    const id = setTimeout(async () => {
      try {
        const res = await searchMulti(q);
        if (!cancelled) { setResults(res.slice(0, 8)); setShowDrop(true); }
      } catch { /* ignore */ }
      finally { if (!cancelled) setLoading(false); }
    }, 350);

    return () => { cancelled = true; clearTimeout(id); };
  }, [term]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (!containerRef.current?.contains(e.target)) {
        setShowDrop(false);
        setFocused(false);
        if (isCompact) setExpanded(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isCompact]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    const q = term.trim();
    if (q.length < 2) { toast('Type at least 2 letters to search'); return; }
    setSearchQuery(q);
    setShowDrop(false);
    navigate('/search?q=' + encodeURIComponent(q));
  };

  const handleClear = () => {
    setTerm('');
    setResults([]);
    setShowDrop(false);
    setSearchQuery('');
    inputRef.current?.focus();
  };

  const handleSelect = (item) => {
    setShowDrop(false);
    setExpanded(false);
    openMovie(item);
  };

  const handleSeeAll = () => {
    setShowDrop(false);
    navigate('/search?q=' + encodeURIComponent(term.trim()));
  };

  // Compact: icon-only until expanded
  if (isCompact && !expanded) {
    return (
      <button
        className="search-btn-icon"
        onClick={() => { setExpanded(true); setTimeout(() => inputRef.current?.focus(), 50); }}
        aria-label="Open search"
        style={{ padding: '6px', borderRadius: '8px', color: '#A1A1AA', background: 'none', border: 'none', cursor: 'pointer' }}
      >
        <SearchIcon size={20} />
      </button>
    );
  }

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <form onSubmit={handleSubmit} className={`search-form${focused ? ' focused' : ''}`}>
        <SearchIcon size={16} style={{ color: '#71717A', flexShrink: 0 }} />
        <input
          ref={inputRef}
          type="text"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          onFocus={() => { setFocused(true); if (term.trim().length > 1) setShowDrop(true); }}
          onBlur={() => setFocused(false)}
          placeholder={t(language, 'search') || 'Search movies, shows…'}
          className="search-input"
          aria-label="Search"
        />
        {loading && (
          <div style={{
            width: 14, height: 14, borderRadius: '50%',
            border: '2px solid rgba(139,92,246,0.25)',
            borderTopColor: '#8B5CF6',
            animation: 'spin 0.8s linear infinite',
            flexShrink: 0,
          }} />
        )}
        {term && !loading && (
          <button type="button" className="search-btn-icon" onClick={handleClear} aria-label="Clear">
            <X size={15} />
          </button>
        )}
        {isCompact && (
          <button type="button" className="search-btn-icon" onClick={() => setExpanded(false)} aria-label="Close">
            <X size={15} />
          </button>
        )}
      </form>

      {showDrop && (
        <div className="search-dropdown" onMouseDown={(e) => e.preventDefault()}>
          {results.length > 0 ? (
            <>
              {results.map((item) => (
                <button
                  key={`${item.media_type}-${item.id}`}
                  className="search-result-item"
                  onClick={() => handleSelect(item)}
                >
                  {posterUrl(item.poster_path, 'w92')
                    ? <img src={posterUrl(item.poster_path, 'w92')} alt="" className="search-result-thumb" />
                    : <div className="search-result-thumb" style={{ display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1rem', background:'#22222E', color:'#71717A' }}>{titleOf(item).charAt(0)}</div>
                  }
                  <div>
                    <p className="search-result-name">{titleOf(item)}</p>
                    <p className="search-result-meta">
                      {item.media_type === 'tv' ? 'TV Series' : 'Movie'}
                      {yearOf(item) ? ` · ${yearOf(item)}` : ''}
                    </p>
                  </div>
                </button>
              ))}
              <button className="search-see-all" onClick={handleSeeAll}>
                See all results for "{term}"
              </button>
            </>
          ) : (
            !loading && (
              <div style={{ padding: '1.25rem', textAlign: 'center', color: '#71717A', fontSize: '0.8rem' }}>
                No results for "{term}"
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
