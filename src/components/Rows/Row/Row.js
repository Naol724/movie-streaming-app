import { useEffect, useState } from 'react';
import "./Row.css";
import axios from "../../../utils/axios";
import YouTube from 'react-youtube';
import StopIcon from '@mui/icons-material/Stop';
import { useApp } from '../../../context/AppContext';
import { getDetails, pickTrailer, yearOf } from '../../../utils/tmdb';
import PosterRail from '../PosterRail/PosterRail';

const Row = ({ title, fetchUrl, isLargeRow, direction = 'right' }) => {
  const [movies, setMovies] = useState([]);
  const [trailerUrl, setTrailerUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentMovie, setCurrentMovie] = useState(null);
  const [trailerLoading, setTrailerLoading] = useState(false);
  const { toast, addToHistory, openMovie } = useApp();

  const base_url = "https://image.tmdb.org/t/p/original";

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        setError(null);
        const request = await axios.get(fetchUrl);
        setMovies(request.data.results);
      } catch (error) {
        console.log("Error fetching movies:", error);
        setError("Failed to load movies");
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [fetchUrl]);

  const handleClick = async (movie) => {
    if (trailerUrl && currentMovie?.id === movie.id) {
      setTrailerUrl("");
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
        setTrailerUrl("");
        openMovie(details);
      }
    } catch {
      setTrailerUrl("");
      toast("Could not load the trailer");
    } finally {
      setTrailerLoading(false);
    }
  };

  const handleStopTrailer = () => {
    setTrailerUrl("");
    setCurrentMovie(null);
  };

  const getYouTubeOpts = () => {
    const width = window.innerWidth;
    const baseOpts = {
      playerVars: { 
        autoplay: 1,
        controls: 1,
        rel: 0,
        showinfo: 0,
        modestbranding: 1,
        iv_load_policy: 3,
        fs: 1,
        cc_load_policy: 0,
        start: 0,
        end: 0
      },
    };

    if (width < 768) {
      return {
        ...baseOpts,
        height: '200',
        width: '100%',
      };
    } else if (width < 1024) {
      return {
        ...baseOpts,
        height: '300',
        width: '100%',
      };
    } else {
      return {
        ...baseOpts,
        height: '390',
        width: '100%',
      };
    }
  };

  if (loading) {
    return (
      <div className="row">
        <h2>{title}</h2>
        <div className="loading">Loading movies...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="row">
        <h2>{title}</h2>
        <div className="error">{error}</div>
      </div>
    );
  }

  return (
    <div className="row">
      <h2>{title}</h2>

      <PosterRail direction={direction}>
        {movies.map((movie) => (
          <div key={`${movie.id}-${movie.media_type || title}`} className="poster-container" onClick={() => handleClick(movie)}>
            <img
              src={`${base_url}${isLargeRow ? movie.poster_path : movie.backdrop_path}`}
              alt={movie.name || movie.title || 'Movie poster'}
              className={`row__poster ${isLargeRow ? 'row__posterLarge' : ''}`}
              loading="lazy"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            
            {/* Description overlay */}
            <div className="poster-overlay">
              <div className="overlay-content">
                <h4 className="movie-title">
                  {movie.title || movie.name}
                </h4>
                <div className="movie-meta">
                  <span className="rating">
                    ⭐ {movie.vote_average?.toFixed(1) || 'N/A'}
                  </span>
                  <span className="year">
                    {yearOf(movie) || 'N/A'}
                  </span>
                </div>
                <p className="movie-description">
                  {movie.overview ? movie.overview.slice(0, 100) + '...' : 'No description available.'}
                </p>
              </div>
            </div>
          </div>
        ))}
      </PosterRail>

      {trailerLoading && <div className="loading">Loading trailer...</div>}

      {trailerUrl && currentMovie && (
        <div className="trailer-section">
          <div className="trailer-header">
            <h3 className="trailer-title">
              Now Playing: {currentMovie.title || currentMovie.name}
            </h3>
            <button className="stop-btn" onClick={handleStopTrailer}>
              <StopIcon />
              Stop Trailer
            </button>
          </div>
          
          <div className="trailer-player" style={{ padding: window.innerWidth < 768 ? "20px" : "40px" }}>
            <YouTube videoId={trailerUrl} opts={getYouTubeOpts()} />
          </div>
          
          <div className="trailer-description">
            <div className="movie-info">
              <div className="movie-details">
                <h4 className="movie-title-full">
                  {currentMovie.title || currentMovie.name}
                </h4>
                <div className="movie-meta-full">
                  <span className="rating-full">
                    ⭐ {currentMovie.vote_average?.toFixed(1) || 'N/A'}
                  </span>
                  <span className="year-full">
                    {yearOf(currentMovie) || 'N/A'}
                  </span>
                  <span className="type-full">
                    {currentMovie.title ? 'Movie' : 'TV Series'}
                  </span>
                </div>
                <p className="movie-overview">
                  {currentMovie.overview || 'No description available for this title.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Row;