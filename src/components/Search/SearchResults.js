import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { posterUrl, searchMulti, titleOf, yearOf } from '../../utils/tmdb';
import './Search.css';

const SearchResults = () => {
  const { searchQuery, setSearchQuery, openMovie } = useApp();
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    searchMulti(searchQuery)
      .then((items) => {
        if (cancelled) return;
        setResults(items);
        setStatus(items.length ? 'ready' : 'empty');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [searchQuery]);

  return (
    <section className="search-page">
      <div className="search-page-bar">
        <h1>Results for “{searchQuery}”</h1>
        <button type="button" onClick={() => setSearchQuery('')}>Back to Home</button>
      </div>
      {status === 'loading' && <p className="search-page-status">Searching...</p>}
      {status === 'error' && <p className="search-page-status">Search is unavailable right now. Check your connection and try again.</p>}
      {status === 'empty' && <p className="search-page-status">No movies or shows matched that search.</p>}
      {status === 'ready' && (
        <div className="search-page-grid">
          {results.map((movie) => (
            <button
              key={`${movie.media_type}-${movie.id}`}
              type="button"
              className="search-card"
              onClick={() => openMovie(movie)}
            >
              {posterUrl(movie.poster_path, 'w342') ? (
                <img src={posterUrl(movie.poster_path, 'w342')} alt="" />
              ) : (
                <div className="search-card-fallback">{titleOf(movie).charAt(0)}</div>
              )}
              <span className="search-card-title">{titleOf(movie)}</span>
              <span className="search-card-meta">
                {movie.media_type === 'tv' ? 'Series' : 'Movie'}
                {yearOf(movie) ? ` · ${yearOf(movie)}` : ''}
                {movie.vote_average ? ` · ${movie.vote_average.toFixed(1)}` : ''}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

export default SearchResults;
