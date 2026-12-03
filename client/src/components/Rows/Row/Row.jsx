import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from '../../../utils/axios.js';
import YouTube from 'react-youtube';
import { StopCircle as StopIcon, Play, Plus, Check, ArrowRight } from 'lucide-react';
import { useApp } from '../../../context/AppContext.jsx';
import { getDetails, pickTrailer, yearOf } from '../../../utils/tmdb.js';
import PosterRail from '../PosterRail/PosterRail.jsx';
import './Row.css';

const Row = ({ title, fetchUrl, isLargeRow, direction = 'right' }) => {
  const [movies,        setMovies]        = useState([]);
  const [trailerUrl,    setTrailerUrl]    = useState('');
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);
  const [currentMovie, setCurrentMovie] = useState(null);
  const [trailerLoading, setTrailerLoading] = useState(false);
  const { toast, addToHistory, openMovie, isInList, toggleMyList } = useApp();

  useEffect(() => {
    axios.get(fetchUrl)
      .then(({ data }) => setMovies(data.results || []))
      .catch(() => setError('Failed to load this row'))
      .finally(() => setLoading(false));
  }, [fetchUrl]);

  const handleClick = async (movie) => {
    if (trailerUrl && currentMovie?.id === movie.id) {
      setTrailerUrl('');
      setCurrentMovie(null);
      return;
    }
    setCurrentMovie(movie);
    setTrailerLoading(true);
    try {
      const details = await getDetails(movie);
      const videoId = pickTrailer(details.videos);
      if (videoId) {
        setTrailerUrl(videoId);
        addToHistory(movie);
      } else {
        openMovie(details);
      }
    } catch {
      setTrailerUrl('');
      toast('Could not load the trailer');
    } finally {
      setTrailerLoading(false);
    }
  };

  const handleStopTrailer = () => { setTrailerUrl(''); setCurrentMovie(null); };

  const youtubeOpts = {
    playerVars: { autoplay: 1, controls: 1, rel: 0, modestbranding: 1, iv_load_policy: 3 },
    ...(window.innerWidth < 768 ? { height: '200', width: '100%' } :
        window.innerWidth < 1024 ? { height: '300', width: '100%' } :
                                    { height: '390', width: '100%' }),
  };

  if (loading) return (
    <div className="row">
      <div className="row-header"><h2>{title}</h2></div>
      <div className="row-loading">
        {[...Array(7)].map((_, i) => <div key={i} className="row-skeleton-card" style={{ height: isLargeRow ? 195 : 124 }} />)}
      </div>
    </div>
  );

  if (error) return (
    <div className="row">
      <div className="row-header"><h2>{title}</h2></div>
      <div className="row-empty">{error}</div>
    </div>
  );

  if (movies.length === 0) return null;

  return (
    <div className="row">
      <div className="row-header">
        <h2>{title}</h2>
        <Link to={`/search`} className="row-see-all">
          Explore <ArrowRight size={12} />
        </Link>
      </div>

      <PosterRail direction={direction}>
        {movies.map((movie) => (
          <div
            key={`${movie.id}-${movie.media_type || ''}`}
            className="poster-container"
            onClick={() => handleClick(movie)}
          >
            <img
              src={`https://image.tmdb.org/t/p/w500${isLargeRow ? movie.poster_path : movie.backdrop_path || movie.poster_path}`}
              alt={movie.title || movie.name || 'Movie poster'}
              className={`row__poster ${isLargeRow ? 'row__posterLarge' : ''}`}
              loading="lazy"
            />

            {/* Hover overlay */}
            <div className="poster-overlay">
              <div className="overlay-content">
                <h4 className="movie-title">{movie.title || movie.name}</h4>
                <div className="movie-meta">
                  <span className="rating">★ {movie.vote_average?.toFixed(1) || 'N/A'}</span>
                  <span className="year">{yearOf(movie) || ''}</span>
                </div>
                <p className="movie-description">
                  {movie.overview ? movie.overview.slice(0, 90) + '…' : ''}
                </p>
                <div className="overlay-actions">
                  <button
                    className="overlay-btn overlay-btn-play"
                    onClick={(e) => { e.stopPropagation(); handleClick(movie); }}
                  >
                    <Play size={10} fill="currentColor" /> Play
                  </button>
                  <button
                    className="overlay-btn overlay-btn-list"
                    onClick={(e) => {
                      e.stopPropagation();
                      const added = toggleMyList(movie);
                      toast(added ? `Added "${movie.title || movie.name}" to My List` : 'Removed from My List');
                    }}
                  >
                    {isInList(movie) ? <Check size={10} /> : <Plus size={10} />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </PosterRail>

      {trailerLoading && <div className="loading">Loading trailer…</div>}

      {trailerUrl && currentMovie && (
        <div className="row-trailer">
          <div className="trailer-header">
            <h3 className="trailer-title">
              Now Playing: {currentMovie.title || currentMovie.name}
            </h3>
            <button className="stop-btn" onClick={handleStopTrailer}>
              <StopIcon size={14} /> Stop
            </button>
          </div>
          <div className="trailer-embed-wrapper">
            <YouTube videoId={trailerUrl} opts={youtubeOpts} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Row;
