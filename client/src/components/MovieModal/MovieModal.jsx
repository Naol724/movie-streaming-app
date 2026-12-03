import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import YouTube from 'react-youtube';
import {
  Play, Plus, Check, ThumbsUp, ThumbsDown, X, ArrowLeft,
  Volume2, VolumeX, Maximize, Minimize, Star, Calendar,
  Clock, Download, ExternalLink,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { getDetails, mediaTypeOf, pickTrailer, titleOf } from '../../utils/tmdb.js';
import './MovieModal.css';

export default function MovieModal({ movie, isOpen, autoPlay = false, onClose }) {
  const {
    toast, isInList, toggleMyList, isDownloaded, toggleDownload,
    addToHistory, ratings, reactions, setRating, setReaction, audioDescription,
  } = useApp();

  const playerRef   = useRef(null);
  const onCloseRef  = useRef(onClose);
  onCloseRef.current = onClose;

  const [details,     setDetails]     = useState(movie);
  const [trailerKey,  setTrailerKey]  = useState('');
  const [isLoading,   setIsLoading]   = useState(false);
  const [error,       setError]       = useState('');
  const [showTrailer, setShowTrailer] = useState(false);
  const [isMuted,     setIsMuted]     = useState(false);
  const [isFullscreen,setIsFullscreen]= useState(false);

  useEffect(() => {
    if (!isOpen || !movie) {
      document.body.style.overflow = '';
      return;
    }
    let cancelled = false;
    document.body.style.overflow = 'hidden';
    setDetails(movie);
    setShowTrailer(false);
    setTrailerKey('');
    setError('');
    setIsLoading(true);

    getDetails(movie)
      .then((full) => {
        if (cancelled) return;
        setDetails(full);
        const key = pickTrailer(full.videos);
        setTrailerKey(key);
        if (key && autoPlay) { setShowTrailer(true); addToHistory(movie); }
        if (!key) setError('No official trailer available');
      })
      .catch(() => { if (!cancelled) setError('Could not load details'); })
      .finally(() => { if (!cancelled) setIsLoading(false); });

    const onKey = (e) => { if (e.key === 'Escape') onCloseRef.current(); };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelled = true;
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen, movie, autoPlay]);

  if (!isOpen || !movie || !details) return null;

  const type        = mediaTypeOf(details);
  const ratingKey   = `${type}-${details.id}`;
  const userRating  = ratings[ratingKey] || 0;
  const reaction    = reactions[ratingKey];
  const listed      = isInList(details);
  const downloaded  = isDownloaded(details);
  const detailSlug  = type === 'movie' ? String(details.id) : `tv-${details.id}`;

  const year = (() => {
    const d = details.release_date || details.first_air_date;
    return d ? new Date(d).getFullYear() : null;
  })();

  const runtime = (() => {
    const m = details.runtime || details.episode_run_time?.[0];
    if (!m) return null;
    const h = Math.floor(m / 60), rem = m % 60;
    return h ? `${h}h ${rem}m` : `${rem}m`;
  })();

  const playTrailer = () => {
    if (trailerKey) { setShowTrailer(true); addToHistory(details); }
    else toast('No trailer is available for this title');
  };

  const handleList = () => {
    const added = toggleMyList(details);
    toast(added ? `Added "${titleOf(details)}" to My List` : `Removed from My List`);
  };

  const youtubeOpts = {
    playerVars: { autoplay: 1, controls: 1, rel: 0, modestbranding: 1, mute: isMuted ? 1 : 0 },
    ...(isFullscreen ? { width: '100%', height: '100%' } :
        window.innerWidth < 768 ? { height: '230', width: '100%' } :
        window.innerWidth < 1024 ? { height: '340', width: '100%' } :
                                    { height: '430', width: '100%' }),
  };

  return (
    <div className={`movie-modal-overlay${isOpen ? ' open' : ''}`} onClick={onClose}>
      <div className="movie-modal" onClick={(e) => e.stopPropagation()}>

        {/* ── Close ──────────────────────────────────────────────── */}
        <button className="modal-close" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>

        {/* ── Trailer / Backdrop ─────────────────────────────────── */}
        {showTrailer && trailerKey ? (
          <div className="modal-player-wrapper">
            <button
              onClick={() => setShowTrailer(false)}
              style={{
                position: 'absolute', top: '0.75rem', left: '0.75rem', zIndex: 10,
                display: 'flex', alignItems: 'center', gap: '5px',
                background: 'rgba(0,0,0,0.65)', border: '1px solid rgba(255,255,255,0.15)',
                color: '#F5F5F7', padding: '5px 12px', borderRadius: '6px',
                cursor: 'pointer', fontSize: '0.78rem', fontFamily: 'inherit',
                backdropFilter: 'blur(8px)',
              }}
            >
              <ArrowLeft size={13} /> Details
            </button>
            <YouTube
              videoId={trailerKey}
              opts={youtubeOpts}
              onReady={(e) => { playerRef.current = e.target; }}
              onEnd={() => setShowTrailer(false)}
            />
            <div className="player-controls">
              <button className="player-ctrl-btn" onClick={() => {
                if (isMuted) playerRef.current?.unMute();
                else playerRef.current?.mute();
                setIsMuted((m) => !m);
              }}>
                {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
              <button className="player-ctrl-btn" onClick={() => setIsFullscreen((f) => !f)}>
                {isFullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
              </button>
            </div>
          </div>
        ) : (
          <div className="modal-backdrop">
            {details.backdrop_path && (
              <img
                src={`https://image.tmdb.org/t/p/original${details.backdrop_path}`}
                alt=""
                className="modal-backdrop-img"
              />
            )}
            <div className="modal-backdrop-gradient" />
          </div>
        )}

        {/* ── Details ────────────────────────────────────────────── */}
        {!isFullscreen && (
          <div className="modal-content">
            {/* Title */}
            <h2 className="modal-title">{titleOf(details)}</h2>

            {/* Meta row */}
            <div className="modal-meta">
              {year && (
                <span className="meta-item">
                  <Calendar size={13} className="meta-icon" /> {year}
                </span>
              )}
              {runtime && (
                <span className="meta-item">
                  <Clock size={13} className="meta-icon" /> {runtime}
                </span>
              )}
              {details.vote_average > 0 && (
                <span className="meta-rating">
                  <Star size={11} fill="#F59E0B" /> {details.vote_average.toFixed(1)}
                </span>
              )}
              {details.adult && (
                <span style={{ background: '#EF4444', color: '#fff', fontSize: '0.65rem', fontWeight: 700, padding: '1px 6px', borderRadius: '3px' }}>18+</span>
              )}
            </div>

            {/* Genre tags */}
            {details.genres?.length > 0 && (
              <div className="modal-genres">
                {details.genres.slice(0, 5).map((g) => (
                  <span key={g.id} className="genre-tag">{g.name}</span>
                ))}
              </div>
            )}

            {/* Overview */}
            {details.overview && (
              <p className="modal-overview">{details.overview}</p>
            )}

            {/* Loading / Error */}
            {isLoading && (
              <div className="modal-loading">
                <div className="modal-spinner" />
                <span>Loading trailer…</span>
              </div>
            )}
            {error && !isLoading && (
              <p style={{ fontSize: '0.8rem', color: '#71717A', marginBottom: '1rem' }}>{error}</p>
            )}

            {/* Action buttons */}
            <div className="modal-actions">
              <button className="action-btn primary" onClick={playTrailer} disabled={isLoading}>
                <Play size={16} fill="currentColor" />
                {isLoading ? 'Loading…' : 'Watch Trailer'}
              </button>
              <button className={`action-btn secondary${listed ? ' active' : ''}`} onClick={handleList}>
                {listed ? <Check size={16} /> : <Plus size={16} />}
                {listed ? 'Saved' : 'My List'}
              </button>
              <button
                className={`action-btn secondary reaction-like${reaction === 'like' ? ' active' : ''}`}
                onClick={() => { setReaction(details, 'like'); toast(reaction === 'like' ? 'Like removed' : 'Liked!'); }}
                aria-label="Like"
              >
                <ThumbsUp size={16} />
              </button>
              <button
                className={`action-btn secondary reaction-down${reaction === 'dislike' ? ' active' : ''}`}
                onClick={() => { setReaction(details, 'dislike'); toast(reaction === 'dislike' ? 'Removed' : 'Not for me'); }}
                aria-label="Dislike"
              >
                <ThumbsDown size={16} />
              </button>
              <button
                className={`action-btn secondary${downloaded ? ' active' : ''}`}
                onClick={() => { const a = toggleDownload(details); toast(a ? 'Added to Downloads' : 'Removed from Downloads'); }}
                aria-label="Download"
              >
                <Download size={16} />
              </button>
            </div>

            {/* Full detail page link */}
            <Link to={`/movies/${detailSlug}`} className="modal-detail-link" onClick={onClose}>
              <ExternalLink size={13} /> View full details, cast &amp; crew
            </Link>

            {/* Star rating */}
            <div className="modal-rating-section">
              <span className="rating-label">Your rating:</span>
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  className="star-btn"
                  onClick={() => { setRating(details, s * 2); toast(`Rated ${s * 2}/10`); }}
                  aria-label={`Rate ${s * 2} out of 10`}
                >
                  <Star
                    size={20}
                    className={s <= Math.round(userRating / 2) ? 'star-icon-filled' : 'star-icon-empty'}
                  />
                </button>
              ))}
              {userRating > 0 && <span className="rating-label">{userRating}/10</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
