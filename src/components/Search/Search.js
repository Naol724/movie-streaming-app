import React, { useEffect, useRef, useState } from 'react';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import { useApp } from '../../context/AppContext';
import { posterUrl, searchMulti, titleOf, yearOf } from '../../utils/tmdb';
import { t } from '../../utils/i18n';
import './Search.css';

const Search = ({ menuOpen = false, onExpand }) => {
  const { language, searchQuery, setSearchQuery, openMovie, toast } = useApp();
  const [searchTerm, setSearchTerm] = useState(searchQuery);
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [compact, setCompact] = useState(() => window.innerWidth < 768);
  const [expanded, setExpanded] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const onResize = () => {
      const nextCompact = window.innerWidth < 768;
      setCompact(nextCompact);
      if (!nextCompact) setExpanded(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (menuOpen) setExpanded(false);
  }, [menuOpen]);

  useEffect(() => {
    if (expanded) inputRef.current?.focus();
  }, [expanded]);

  useEffect(() => {
    setSearchTerm(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const query = searchTerm.trim();
    if (query.length < 2) {
      setSearchResults([]);
      setShowResults(false);
      setIsLoading(false);
      return undefined;
    }

    let cancelled = false;
    setIsLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const results = await searchMulti(query);
        if (cancelled) return;
        setSearchResults(results.slice(0, 8));
        setShowResults(true);
      } catch (error) {
        if (!cancelled) {
          setSearchResults([]);
          setShowResults(true);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchTerm]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const query = searchTerm.trim();
    if (query.length < 2) {
      toast('Type at least 2 letters to search');
      return;
    }
    setSearchQuery(query);
    setShowResults(false);
    setExpanded(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearSearch = () => {
    setSearchTerm('');
    setSearchResults([]);
    setShowResults(false);
    setSearchQuery('');
  };

  const openSearch = () => {
    setExpanded(true);
    onExpand && onExpand();
  };

  const closeSearch = () => {
    setExpanded(false);
    setShowResults(false);
    setIsFocused(false);
  };

  useEffect(() => {
    if (!expanded) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') closeSearch();
    };
    const onPointerDown = (event) => {
      if (!event.target.closest('.search-container')) closeSearch();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [expanded]);

  return (
    <div className={`search-container ${compact ? 'is-compact' : ''} ${expanded ? 'is-open' : ''}`}>
      {compact && !expanded ? (
        <button type="button" className="search-icon-btn" aria-label={t(language, 'search')} onClick={openSearch}>
          <SearchIcon />
        </button>
      ) : (
      <div className="search-wrapper">
        <form onSubmit={handleSubmit} className={`search-form ${isFocused ? 'focused' : ''}`}>
          <SearchIcon className="search-form-icon" />
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            onFocus={() => {
              setIsFocused(true);
              if (searchTerm.trim().length > 1) setShowResults(true);
            }}
            placeholder={t(language, 'search')}
            className="search-input"
            aria-label={t(language, 'search')}
          />
          {isLoading && <div className="search-loading"></div>}
          {searchTerm && (
            <CloseIcon className="search-clear" onClick={clearSearch} />
          )}
          {compact && (
            <button type="button" className="search-collapse" aria-label="Close search" onClick={closeSearch}>
              <CloseIcon />
            </button>
          )}
        </form>

        {showResults && (
          <div className="search-results" onMouseDown={(event) => event.preventDefault()}>
            {searchResults.length > 0 ? (
              <>
                <div className="search-results-header">
                  <span>Search Results ({searchResults.length})</span>
                </div>
                {searchResults.map((result) => (
                  <div
                    key={`${result.media_type}-${result.id}`}
                    className="search-result-item"
                    onClick={() => {
                      setShowResults(false);
                      setExpanded(false);
                      openMovie(result);
                    }}
                  >
                    <div className="result-image">
                      {posterUrl(result.poster_path, 'w185') ? (
                        <img src={posterUrl(result.poster_path, 'w185')} alt="" />
                      ) : (
                        <div className="placeholder-image">{titleOf(result).charAt(0)}</div>
                      )}
                    </div>
                    <div className="result-info">
                      <div className="result-title">{titleOf(result)}</div>
                      <div className="result-meta">
                        {result.media_type === 'tv' ? 'TV Show' : 'Movie'}
                        {yearOf(result) ? ` • ${yearOf(result)}` : ''}
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" className="search-see-all" onClick={handleSubmit}>
                  See all results
                </button>
              </>
            ) : (
              <div className="no-results">
                <SearchIcon />
                <span>{isLoading ? 'Searching...' : `No results found for "${searchTerm}"`}</span>
              </div>
            )}
          </div>
        )}
      </div>
      )}
    </div>
  );
};

export default Search;
