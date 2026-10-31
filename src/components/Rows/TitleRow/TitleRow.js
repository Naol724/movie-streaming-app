import React from 'react';
import { useApp } from '../../../context/AppContext';
import { posterUrl, titleOf, yearOf } from '../../../utils/tmdb';
import PosterRail from '../PosterRail/PosterRail';

const TitleRow = ({ title, movies, empty, rowId, direction = 'right' }) => {
  const { openMovie } = useApp();

  return (
    <div className="row" id={rowId}>
      <h2>{title}</h2>
      {movies.length === 0 ? (
        <p className="row-empty">{empty}</p>
      ) : (
        <PosterRail direction={direction}>
          {movies.map((movie) => {
            const image = posterUrl(movie.poster_path || movie.backdrop_path, 'w342');
            return (
              <div
                key={`${movie.media_type}-${movie.id}`}
                className="poster-container"
                onClick={() => openMovie(movie)}
              >
                {image ? (
                  <img
                    src={image}
                    alt={titleOf(movie)}
                    className="row__poster row__posterLarge"
                    loading="lazy"
                  />
                ) : (
                  <div className="row__poster row__posterLarge poster-fallback">{titleOf(movie).charAt(0)}</div>
                )}
                <div className="poster-overlay">
                  <div className="overlay-content">
                    <h4 className="movie-title">{titleOf(movie)}</h4>
                    <div className="movie-meta">
                      <span className="rating">⭐ {movie.vote_average?.toFixed?.(1) || 'N/A'}</span>
                      <span className="year">{yearOf(movie) || 'Saved'}</span>
                    </div>
                    <p className="movie-description">
                      {movie.overview ? `${movie.overview.slice(0, 100)}...` : 'Saved to this profile.'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </PosterRail>
      )}
    </div>
  );
};

export default TitleRow;
