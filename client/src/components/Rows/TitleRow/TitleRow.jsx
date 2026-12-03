import { useApp } from '../../../context/AppContext.jsx';
import { posterUrl, titleOf, yearOf } from '../../../utils/tmdb.js';
import PosterRail from '../PosterRail/PosterRail.jsx';
import { Play, Star } from 'lucide-react';
import '../../Rows/Row/Row.css';

export default function TitleRow({ title, movies, empty, rowId, direction = 'right' }) {
  const { openMovie, isInList, toggleMyList, toast } = useApp();

  if (movies.length === 0 && !empty) return null;

  return (
    <div className="row" id={rowId}>
      <div className="row-header">
        <h2>{title}</h2>
        {movies.length > 0 && (
          <span style={{ fontSize: '0.75rem', color: '#71717A' }}>
            {movies.length} title{movies.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {movies.length === 0 ? (
        <p className="row-empty">{empty}</p>
      ) : (
        <PosterRail direction={direction}>
          {movies.map((movie) => {
            const img = posterUrl(movie.poster_path, 'w342');
            const inList = isInList(movie);
            return (
              <div
                key={`${movie.media_type}-${movie.id}`}
                className="poster-container"
                onClick={() => openMovie(movie)}
              >
                {img ? (
                  <img
                    src={img}
                    alt={titleOf(movie)}
                    className="row__poster row__posterLarge"
                    loading="lazy"
                  />
                ) : (
                  <div
                    className="title-placeholder row__poster row__posterLarge"
                    style={{ background: 'linear-gradient(135deg,#8B5CF6,#6D28D9)' }}
                  >
                    {titleOf(movie).charAt(0)}
                  </div>
                )}

                <div className="poster-overlay">
                  <div className="overlay-content">
                    <h4 className="movie-title">{titleOf(movie)}</h4>
                    <div className="movie-meta">
                      {movie.vote_average > 0 && (
                        <span className="rating">
                          <Star size={9} fill="#F59E0B" color="#F59E0B" /> {movie.vote_average?.toFixed(1)}
                        </span>
                      )}
                      {yearOf(movie) && <span className="year">{yearOf(movie)}</span>}
                    </div>
                    <div className="overlay-actions">
                      <button
                        className="overlay-btn overlay-btn-play"
                        onClick={(e) => { e.stopPropagation(); openMovie(movie, { autoPlay: true }); }}
                      >
                        <Play size={9} fill="currentColor" /> Play
                      </button>
                      <button
                        className="overlay-btn overlay-btn-list"
                        onClick={(e) => {
                          e.stopPropagation();
                          const added = toggleMyList(movie);
                          toast(added ? `Added "${titleOf(movie)}"` : `Removed from My List`);
                        }}
                      >
                        {inList ? '✓' : '+'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </PosterRail>
      )}
    </div>
  );
}
