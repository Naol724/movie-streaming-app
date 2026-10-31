import React, { useEffect, useRef, useState } from 'react';
import YouTube from 'react-youtube';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';
import StarIcon from '@mui/icons-material/Star';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import DownloadIcon from '@mui/icons-material/Download';
import { useApp } from '../../context/AppContext';
import { getDetails, mediaTypeOf, pickTrailer, titleOf } from '../../utils/tmdb';
import './MovieModal.css';

const MovieModal = ({ movie, isOpen, autoPlay = false, onClose }) => {
  const {
    toast,
    isInList,
    toggleMyList,
    isDownloaded,
    toggleDownload,
    addToHistory,
    ratings,
    reactions,
    setRating,
    setReaction,
    audioDescription,
  } = useApp();
  const playerRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [details, setDetails] = useState(movie);
  const [trailerUrl, setTrailerUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);

  useEffect(() => {
    if (!isOpen || !movie) {
      document.body.style.overflow = '';
      return undefined;
    }

    let cancelled = false;
    document.body.style.overflow = 'hidden';
    setDetails(movie);
    setShowTrailer(false);
    setTrailerUrl('');
    setError('');
    setIsLoading(true);

    getDetails(movie)
      .then((full) => {
        if (cancelled) return;
        setDetails(full);
        const key = pickTrailer(full.videos);
        setTrailerUrl(key);
        if (key && autoPlay) setShowTrailer(true);
        if (!key) setError('No trailer is available for this title');
      })
      .catch(() => {
        if (!cancelled) setError('Could not load details for this title');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    const onKey = (event) => {
      if (event.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKey);

    return () => {
      cancelled = true;
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen, movie, autoPlay]);

  if (!isOpen || !movie || !details) return null;

  const ratingKey = `${mediaTypeOf(details)}-${details.id}`;
  const userRating = ratings[ratingKey] || 0;
  const reaction = reactions[ratingKey];
  const listed = isInList(details);
  const downloaded = isDownloaded(details);

  const playTrailer = () => {
    if (trailerUrl) {
      setShowTrailer(true);
      addToHistory(details);
      if (audioDescription) toast('Audio description is on for this title');
      return;
    }
    if (!isLoading) toast('No trailer is available for this title');
  };

  const handleAddToList = () => {
    const added = toggleMyList(details);
    toast(added ? `Added to My List: ${titleOf(details)}` : `Removed from My List: ${titleOf(details)}`);
  };

  const handleDownload = () => {
    const added = toggleDownload(details);
    toast(added ? `Saved to Downloads: ${titleOf(details)}` : `Removed from Downloads: ${titleOf(details)}`);
  };

  const toggleMute = () => {
    const player = playerRef.current;
    if (player) {
      if (isMuted) player.unMute();
      else player.mute();
    }
    setIsMuted((current) => !current);
  };

  const formatRuntime = (minutes) => {
    if (!minutes) return '';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const releaseYear = () => {
    const date = details.release_date || details.first_air_date;
    return date ? new Date(date).getFullYear() : 'N/A';
  };

  const youtubeOpts = () => {
    const baseOpts = {
      playerVars: {
        autoplay: 1,
        controls: 1,
        rel: 0,
        modestbranding: 1,
        mute: isMuted ? 1 : 0,
      },
    };
    if (isFullscreen) return { ...baseOpts, width: '100%', height: '100%' };
    if (window.innerWidth < 768) return { ...baseOpts, height: '250', width: '100%' };
    if (window.innerWidth < 1024) return { ...baseOpts, height: '350', width: '100%' };
    return { ...baseOpts, height: '450', width: '100%' };
  };

  return (
    <div className={`movie-modal-overlay ${isOpen ? 'open' : ''}`} onClick={onClose}>
      <div className={`movie-modal ${isFullscreen ? 'fullscreen' : ''}`} onClick={(event) => event.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose} aria-label="Close">
          <CloseIcon />
        </button>

        <div className="modal-video-section">
          {showTrailer && trailerUrl ? (
            <div className="video-container">
              <button className="back-btn" onClick={() => setShowTrailer(false)}>
                <ArrowBackIcon />
                Back to Details
              </button>
              <YouTube
                videoId={trailerUrl}
                opts={youtubeOpts()}
                onReady={(event) => {
                  playerRef.current = event.target;
                }}
                onEnd={() => setShowTrailer(false)}
                onError={() => {
                  setError('The trailer could not be played');
                  setShowTrailer(false);
                }}
              />
              <div className="video-controls">
                <button className="control-btn" onClick={toggleMute} aria-label={isMuted ? 'Unmute' : 'Mute'}>
                  {isMuted ? <VolumeOffIcon /> : <VolumeUpIcon />}
                </button>
                <button className="control-btn" onClick={() => setIsFullscreen((current) => !current)} aria-label="Fullscreen">
                  {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
                </button>
              </div>
            </div>
          ) : (
            <div
              className="modal-backdrop"
              style={{
                backgroundImage: `url(https://image.tmdb.org/t/p/original/${details.backdrop_path || details.poster_path || ''})`,
              }}
            >
              <div className="backdrop-overlay">
                <div className="modal-content-overlay">
                  <h1 className="modal-title">{titleOf(details)}</h1>
                  <div className="modal-meta">
                    <div className="meta-item">
                      <StarIcon className="meta-icon" />
                      <span>{details.vote_average?.toFixed?.(1) || 'N/A'}</span>
                    </div>
                    <div className="meta-item">
                      <CalendarTodayIcon className="meta-icon" />
                      <span>{releaseYear()}</span>
                    </div>
                    {(details.runtime || details.episode_run_time?.[0]) && (
                      <div className="meta-item">
                        <AccessTimeIcon className="meta-icon" />
                        <span>{formatRuntime(details.runtime || details.episode_run_time?.[0])}</span>
                      </div>
                    )}
                  </div>

                  <div className="modal-actions">
                    <button className="action-btn primary" onClick={playTrailer}>
                      <PlayArrowIcon />
                      Play
                    </button>
                    <button className="action-btn secondary" onClick={playTrailer} disabled={isLoading}>
                      <PlayArrowIcon />
                      {isLoading ? 'Loading...' : 'Trailer'}
                    </button>
                    <button className={`action-btn secondary ${listed ? 'active' : ''}`} onClick={handleAddToList}>
                      {listed ? <CheckIcon /> : <AddIcon />}
                      {listed ? 'In My List' : 'My List'}
                    </button>
                  </div>

                  {isLoading && (
                    <div className="loading-indicator">
                      <div className="spinner"></div>
                      <span>Loading trailer...</span>
                    </div>
                  )}
                  {error && <div className="error-message"><span>{error}</span></div>}
                </div>
              </div>
            </div>
          )}
        </div>

        {!isFullscreen && (
          <div className="modal-details">
            <div className="details-main">
              <div className="overview-section">
                <h3>Overview</h3>
                <p className="overview-text">{details.overview || 'No description available.'}</p>
              </div>
              <div className="rating-section">
                <h4>Rate this title</h4>
                <div className="star-rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      className={`star-btn ${userRating >= star ? 'active' : ''}`}
                      onClick={() => {
                        setRating(details, star);
                        toast(`Rated ${star} star${star > 1 ? 's' : ''}`);
                      }}
                    >
                      <StarIcon />
                    </button>
                  ))}
                </div>
              </div>
              <div className="quick-actions">
                <button
                  className={`quick-action-btn ${reaction === 'like' ? 'active' : ''}`}
                  onClick={() => {
                    setReaction(details, 'like');
                    toast(reaction === 'like' ? 'Like removed' : 'Liked');
                  }}
                  aria-label="Like"
                >
                  <ThumbUpIcon />
                </button>
                <button
                  className={`quick-action-btn ${reaction === 'dislike' ? 'active' : ''}`}
                  onClick={() => {
                    setReaction(details, 'dislike');
                    toast(reaction === 'dislike' ? 'Dislike removed' : 'Not for me');
                  }}
                  aria-label="Dislike"
                >
                  <ThumbDownIcon />
                </button>
                <button className={`quick-action-btn ${downloaded ? 'active' : ''}`} onClick={handleDownload} aria-label="Download">
                  <DownloadIcon />
                </button>
              </div>
            </div>
            <div className="details-sidebar">
              {details.genres?.length > 0 && (
                <div className="detail-item">
                  <strong>Genres:</strong>
                  <div className="genre-tags">
                    {details.genres.map((genre) => (
                      <span key={genre.id} className="genre-tag">{genre.name}</span>
                    ))}
                  </div>
                </div>
              )}
              {details.production_companies?.length > 0 && (
                <div className="detail-item">
                  <strong>Production:</strong>
                  <span>{details.production_companies[0].name}</span>
                </div>
              )}
              {details.original_language && (
                <div className="detail-item">
                  <strong>Language:</strong>
                  <span>{details.original_language.toUpperCase()}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieModal;
