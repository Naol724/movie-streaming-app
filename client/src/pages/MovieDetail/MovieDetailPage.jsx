import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import YouTube from 'react-youtube';
import {
  ArrowLeft, Play, Plus, Check, Star, Calendar, Clock,
  Volume2, VolumeX, Maximize, ThumbsUp, Download,
  Film, Tv, ExternalLink, MessageSquare, Send, Trash2,
  Pencil, AlertCircle, ChevronDown,
} from 'lucide-react';

import tmdbClient from '../../utils/axios.js';
import { posterUrl, pickTrailer, titleOf, yearOf, mediaTypeOf } from '../../utils/tmdb.js';
import { reviewsApi, ratingsApi } from '../../services/api.js';
import { useApp } from '../../context/AppContext.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import Header from '../../components/Header/Header.jsx';
import Footer from '../../components/Footer/Footer.jsx';
import useSEO from '../../hooks/useSEO.js';
import ReviewsSection from '../../features/movies/ReviewsSection.jsx';

const API_KEY = '199f6a4afd9b115e1b33afd1c1c83bd3';

function fetchMovieDetails(id, type = 'movie') {
  return tmdbClient.get(`/${type}/${id}`, {
    params: {
      api_key:            API_KEY,
      language:           'en-US',
      append_to_response: 'videos,credits,similar,recommendations,external_ids',
    },
  });
}

// ── Skeleton ────────────────────────────────────────────────────────────────
function DetailSkeleton() {
  return (
    <div style={{ minHeight: '100vh', background: '#101014', color: '#F5F5F7' }}>
      <Header />
      <div style={{ paddingTop: '72px' }}>
        <div className="skeleton" style={{ height: '70vh', width: '100%', borderRadius: 0 }} />
        <div className="page-container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
          <div className="skeleton" style={{ height: '2rem', width: '40%', marginBottom: '1rem' }} />
          <div className="skeleton" style={{ height: '1rem', width: '60%', marginBottom: '0.5rem' }} />
          <div className="skeleton" style={{ height: '1rem', width: '50%', marginBottom: '2rem' }} />
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ width: '120px', height: '180px', borderRadius: '8px', flexShrink: 0 }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Rating stars ─────────────────────────────────────────────────────────────
function RatingStars({ score }) {
  const stars = Math.round(score / 2);
  return (
    <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={14}
          style={{
            fill:  s <= stars ? '#F59E0B' : 'none',
            color: s <= stars ? '#F59E0B' : '#71717A',
          }}
        />
      ))}
      <span style={{ color: '#A1A1AA', fontSize: '0.75rem', marginLeft: '4px' }}>
        {score?.toFixed(1)}
      </span>
    </div>
  );
}

// ── Cast card ─────────────────────────────────────────────────────────────────
function CastCard({ person }) {
  const img = person.profile_path
    ? `https://image.tmdb.org/t/p/w185${person.profile_path}`
    : null;
  return (
    <div style={{
      flexShrink: 0,
      width: '110px',
      textAlign: 'center',
      cursor: 'pointer',
    }}>
      <div style={{
        width: '110px', height: '110px', borderRadius: '50%', overflow: 'hidden',
        background: '#191922', border: '2px solid #2A2A38', marginBottom: '8px',
      }}>
        {img
          ? <img src={img} alt={person.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '2rem', color: '#71717A' }}>
                {person.name?.charAt(0)}
              </span>
            </div>
          )}
      </div>
      <p style={{ fontSize: '0.75rem', fontWeight: 600, color: '#F5F5F7', margin: '0 0 2px' }} className="line-clamp-1">
        {person.name}
      </p>
      <p style={{ fontSize: '0.7rem', color: '#A1A1AA' }} className="line-clamp-1">
        {person.character || person.job || ''}
      </p>
    </div>
  );
}

// ── Movie card (similar / recommended) ───────────────────────────────────────
function RelatedCard({ movie, onClick }) {
  const title  = titleOf(movie);
  const year   = yearOf(movie);
  const poster = posterUrl(movie.poster_path, 'w185');

  return (
    <button
      onClick={() => onClick(movie)}
      style={{
        flexShrink: 0, width: '130px', background: 'none',
        border: 'none', cursor: 'pointer', textAlign: 'left', padding: 0,
      }}
    >
      <div className="card card-hover" style={{ overflow: 'hidden', marginBottom: '8px', aspectRatio: '2/3' }}>
        {poster
          ? <img src={poster} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : (
            <div style={{ width: '100%', height: '100%', background: '#191922', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Film size={28} color="#71717A" />
            </div>
          )}
      </div>
      <p style={{ fontSize: '0.75rem', fontWeight: 600, color: '#F5F5F7', margin: '0 0 2px' }} className="line-clamp-2">
        {title}
      </p>
      {year && <p style={{ fontSize: '0.7rem', color: '#A1A1AA' }}>{year}</p>}
    </button>
  );
}

// ── Scroll row wrapper ────────────────────────────────────────────────────────
function ScrollRow({ title, children }) {
  return (
    <section style={{ marginBottom: '3rem' }}>
      <h2 style={{
        fontFamily: 'Lexend, sans-serif', fontWeight: 600,
        fontSize: '1.25rem', color: '#F5F5F7', marginBottom: '1rem',
      }}>
        {title}
      </h2>
      <div className="no-scrollbar" style={{
        display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '0.5rem',
      }}>
        {children}
      </div>
    </section>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────
export default function MovieDetailPage() {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const { openMovie, toggleMyList, isInList, toast, ratings, setRating } = useApp();
  const { isAuthenticated } = useAuth();

  // SEO — set once the movie loads
  useSEO(
    movie ? `${titleOf(movie)}${yearOf(movie) ? ` (${yearOf(movie)})` : ''} — VYORA` : 'Loading — VYORA',
    movie?.overview?.slice(0, 155) || 'Movie details on VYORA'
  );

  const [movie,     setMovie]     = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [trailerKey,setTrailerKey] = useState('');
  const [showPlayer,setShowPlayer] = useState(false);
  const [isMuted,   setIsMuted]   = useState(false);

  const mediaType = movie ? mediaTypeOf(movie) : 'movie';
  const inList    = movie ? isInList(movie) : false;
  const userScore = movie ? (ratings[`${mediaType}-${movie.id}`] || 0) : 0;

  // Determine numeric id from URL — could be "123" or "tv-123"
  const [tmdbType, tmdbId] = id.includes('-')
    ? id.split('-')
    : ['movie', id];

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await fetchMovieDetails(tmdbId, tmdbType);
      setMovie(data);
      const key = pickTrailer(data.videos);
      setTrailerKey(key);
    } catch (err) {
      // Try alternate media type
      try {
        const alt = tmdbType === 'movie' ? 'tv' : 'movie';
        const { data } = await fetchMovieDetails(tmdbId, alt);
        setMovie({ ...data, media_type: alt });
        const key = pickTrailer(data.videos);
        setTrailerKey(key);
      } catch {
        setError('Could not load this title. It may not exist or may have been removed.');
      }
    } finally {
      setLoading(false);
    }
  }, [tmdbId, tmdbType]);

  useEffect(() => { load(); }, [load]);

  // Scroll to top on mount
  useEffect(() => { window.scrollTo(0, 0); }, [id]);

  if (loading) return <DetailSkeleton />;

  if (error || !movie) {
    return (
      <div style={{ minHeight: '100vh', background: '#101014', color: '#F5F5F7' }}>
        <Header />
        <div style={{ paddingTop: '72px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem', textAlign: 'center', padding: '2rem' }}>
          <Film size={48} color="#71717A" />
          <h1 style={{ fontSize: '1.5rem', fontFamily: 'Lexend, sans-serif' }}>Title not found</h1>
          <p style={{ color: '#A1A1AA', maxWidth: '24rem' }}>{error}</p>
          <button onClick={() => navigate(-1)} className="btn btn-secondary">← Go Back</button>
        </div>
      </div>
    );
  }

  const title       = titleOf(movie);
  const year        = yearOf(movie);
  const backdrop    = movie.backdrop_path ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}` : null;
  const poster      = posterUrl(movie.poster_path, 'w342');
  const genres      = movie.genres || [];
  const runtime     = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : movie.episode_run_time?.[0] ? `${movie.episode_run_time[0]}m / ep` : null;
  const cast        = (movie.credits?.cast || []).slice(0, 16);
  const directors   = (movie.credits?.crew || []).filter((c) => c.job === 'Director').slice(0, 3);
  const writers     = (movie.credits?.crew || []).filter((c) => ['Writer', 'Screenplay', 'Story'].includes(c.job)).slice(0, 3);
  const similar     = (movie.similar?.results || []).filter((m) => m.poster_path).slice(0, 12);
  const recommended = (movie.recommendations?.results || []).filter((m) => m.poster_path).slice(0, 12);
  const companies   = (movie.production_companies || []).slice(0, 4);

  const handleRelated = (item) => {
    const type = mediaTypeOf(item);
    const slug = type === 'movie' ? String(item.id) : `tv-${item.id}`;
    navigate(`/movies/${slug}`);
  };

  const handleWatchTrailer = () => {
    if (trailerKey) setShowPlayer(true);
    else toast('No trailer available for this title');
  };

  const handleAddToList = () => {
    const added = toggleMyList(movie);
    toast(added ? `Added "${title}" to My List` : `Removed "${title}" from My List`);
  };

  const youtubeOpts = {
    height: '100%',
    width:  '100%',
    playerVars: {
      autoplay:   1,
      controls:   1,
      rel:        0,
      mute:       isMuted ? 1 : 0,
      modestbranding: 1,
    },
  };

  return (
    <div style={{ minHeight: '100vh', background: '#101014', color: '#F5F5F7' }}>
      <Header />

      <div style={{ paddingTop: '64px' }}>
        {/* ── Hero backdrop ───────────────────────────────────────────── */}
        <div style={{ position: 'relative', height: 'min(70vh, 540px)', overflow: 'hidden' }}>
          {showPlayer && trailerKey ? (
            <div style={{ position: 'absolute', inset: 0, background: '#000' }}>
              <YouTube
                videoId={trailerKey}
                opts={youtubeOpts}
                style={{ width: '100%', height: '100%' }}
              />
              {/* Controls overlay */}
              <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.5rem', zIndex: 10 }}>
                <button
                  onClick={() => setIsMuted((m) => !m)}
                  className="btn-icon glass"
                  style={{ color: '#F5F5F7', borderRadius: '50%', padding: '0.5rem' }}
                >
                  {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
                <button
                  onClick={() => setShowPlayer(false)}
                  className="btn-icon glass"
                  style={{ color: '#F5F5F7', borderRadius: '50%', padding: '0.5rem' }}
                >
                  ✕
                </button>
              </div>
            </div>
          ) : (
            <>
              {backdrop && (
                <img
                  src={backdrop}
                  alt={title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              )}
              {/* Gradient overlays */}
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(16,16,20,0.95) 0%, rgba(16,16,20,0.5) 55%, transparent 100%)' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #101014 0%, rgba(16,16,20,0.3) 40%, transparent 100%)' }} />

              {/* Back button */}
              <button
                onClick={() => navigate(-1)}
                style={{
                  position: 'absolute', top: '1.5rem', left: '1.5rem', zIndex: 10,
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                  background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)',
                  color: '#F5F5F7', padding: '0.4rem 0.9rem', borderRadius: '2rem',
                  cursor: 'pointer', fontSize: '0.85rem', backdropFilter: 'blur(8px)',
                }}
              >
                <ArrowLeft size={16} /> Back
              </button>

              {/* Hero content */}
              <div style={{
                position: 'absolute', bottom: '2.5rem', left: '0', right: '0',
                padding: '0 2rem', maxWidth: '640px',
              }}>
                {/* Media type badge */}
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                  background: 'rgba(139,92,246,0.2)', border: '1px solid rgba(139,92,246,0.4)',
                  color: '#8B5CF6', padding: '0.2rem 0.6rem', borderRadius: '4px',
                  fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase',
                  letterSpacing: '0.08em', marginBottom: '0.75rem',
                }}>
                  {mediaType === 'tv' ? <Tv size={12} /> : <Film size={12} />}
                  {mediaType === 'tv' ? 'TV Series' : 'Movie'}
                </span>

                <h1 style={{
                  fontFamily: 'Lexend, sans-serif', fontWeight: 700,
                  fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
                  lineHeight: 1.1, marginBottom: '0.75rem', textShadow: '0 2px 12px rgba(0,0,0,0.6)',
                }}>
                  {title}
                </h1>

                {/* Meta row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                  {year && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: '#A1A1AA' }}>
                      <Calendar size={14} /> {year}
                    </span>
                  )}
                  {runtime && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: '#A1A1AA' }}>
                      <Clock size={14} /> {runtime}
                    </span>
                  )}
                  {movie.vote_average > 0 && <RatingStars score={movie.vote_average} />}
                  {movie.adult && (
                    <span style={{ background: '#EF4444', color: '#fff', fontSize: '0.65rem', fontWeight: 700, padding: '1px 6px', borderRadius: '3px' }}>18+</span>
                  )}
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {trailerKey && (
                    <button
                      onClick={handleWatchTrailer}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                        background: 'linear-gradient(135deg, #8B5CF6, #6D28D9)',
                        color: '#fff', border: 'none', padding: '0.6rem 1.4rem',
                        borderRadius: '0.5rem', fontWeight: 600, fontSize: '0.9rem',
                        cursor: 'pointer', transition: 'all 0.2s',
                      }}
                    >
                      <Play size={18} fill="currentColor" /> Watch Trailer
                    </button>
                  )}
                  <button
                    onClick={handleAddToList}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                      background: 'rgba(255,255,255,0.1)', color: '#F5F5F7',
                      border: '1px solid rgba(255,255,255,0.2)',
                      padding: '0.6rem 1.2rem', borderRadius: '0.5rem',
                      fontWeight: 500, fontSize: '0.9rem', cursor: 'pointer',
                      backdropFilter: 'blur(8px)', transition: 'all 0.2s',
                    }}
                  >
                    {inList ? <Check size={18} /> : <Plus size={18} />}
                    {inList ? 'In My List' : 'My List'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* ── Detail body ─────────────────────────────────────────────── */}
        <div className="page-container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 300px', gap: '3rem' }}>

            {/* Left column */}
            <div>
              {/* Genres */}
              {genres.length > 0 && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                  {genres.map((g) => (
                    <span key={g.id} className="badge badge-accent">{g.name}</span>
                  ))}
                </div>
              )}

              {/* Overview */}
              {movie.overview && (
                <p style={{ color: '#A1A1AA', lineHeight: 1.7, fontSize: '0.95rem', marginBottom: '2rem', maxWidth: '70ch' }}>
                  {movie.overview}
                </p>
              )}

              {/* Crew */}
              {(directors.length > 0 || writers.length > 0) && (
                <div style={{ marginBottom: '2rem', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                  {directors.length > 0 && (
                    <div>
                      <p style={{ fontSize: '0.75rem', color: '#71717A', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.3rem' }}>Director</p>
                      <p style={{ fontSize: '0.9rem', color: '#F5F5F7', fontWeight: 500 }}>{directors.map((d) => d.name).join(', ')}</p>
                    </div>
                  )}
                  {writers.length > 0 && (
                    <div>
                      <p style={{ fontSize: '0.75rem', color: '#71717A', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.3rem' }}>Screenplay</p>
                      <p style={{ fontSize: '0.9rem', color: '#F5F5F7', fontWeight: 500 }}>{writers.map((w) => w.name).join(', ')}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Cast */}
              {cast.length > 0 && (
                <ScrollRow title="Cast">
                  {cast.map((person) => (
                    <CastCard key={person.id} person={person} />
                  ))}
                </ScrollRow>
              )}

              {/* Similar */}
              {similar.length > 0 && (
                <ScrollRow title="More Like This">
                  {similar.map((m) => (
                    <RelatedCard key={m.id} movie={m} onClick={handleRelated} />
                  ))}
                </ScrollRow>
              )}

              {/* Recommended */}
              {recommended.length > 0 && (
                <ScrollRow title="Recommended">
                  {recommended.map((m) => (
                    <RelatedCard key={m.id} movie={m} onClick={handleRelated} />
                  ))}
                </ScrollRow>
              )}

              {/* Reviews */}
              <ReviewsSection tmdbId={parseInt(tmdbId)} mediaType={mediaType} />
            </div>

            {/* Right sidebar */}
            <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Poster */}
              {poster && (
                <div className="card" style={{ overflow: 'hidden', aspectRatio: '2/3' }}>
                  <img src={poster} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}

              {/* Your rating */}
              <div className="card" style={{ padding: '1.25rem' }}>
                <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#71717A', marginBottom: '0.75rem' }}>
                  Your Rating
                </p>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setRating(movie, s * 2);
                        toast(`Rated "${title}" ${s * 2}/10`);
                      }}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
                    >
                      <Star
                        size={22}
                        style={{
                          fill:  s <= userScore / 2 ? '#F59E0B' : 'none',
                          color: s <= userScore / 2 ? '#F59E0B' : '#2A2A38',
                          transition: 'all 0.15s',
                        }}
                      />
                    </button>
                  ))}
                </div>
                {userScore > 0 && (
                  <p style={{ fontSize: '0.75rem', color: '#A1A1AA', marginTop: '0.4rem' }}>
                    You rated this {userScore}/10
                  </p>
                )}
              </div>

              {/* Facts */}
              <div className="card" style={{ padding: '1.25rem' }}>
                <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#71717A', marginBottom: '1rem' }}>
                  Details
                </p>
                <dl style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {movie.status && (
                    <div>
                      <dt style={{ fontSize: '0.7rem', color: '#71717A', marginBottom: '1px' }}>Status</dt>
                      <dd style={{ fontSize: '0.85rem', color: '#F5F5F7' }}>{movie.status}</dd>
                    </div>
                  )}
                  {movie.original_language && (
                    <div>
                      <dt style={{ fontSize: '0.7rem', color: '#71717A', marginBottom: '1px' }}>Language</dt>
                      <dd style={{ fontSize: '0.85rem', color: '#F5F5F7', textTransform: 'uppercase' }}>{movie.original_language}</dd>
                    </div>
                  )}
                  {movie.vote_count > 0 && (
                    <div>
                      <dt style={{ fontSize: '0.7rem', color: '#71717A', marginBottom: '1px' }}>TMDB Score</dt>
                      <dd style={{ fontSize: '0.85rem', color: '#F5F5F7' }}>
                        {movie.vote_average?.toFixed(1)} / 10
                        <span style={{ color: '#71717A', fontSize: '0.7rem' }}> ({movie.vote_count?.toLocaleString()} votes)</span>
                      </dd>
                    </div>
                  )}
                  {movie.budget > 0 && (
                    <div>
                      <dt style={{ fontSize: '0.7rem', color: '#71717A', marginBottom: '1px' }}>Budget</dt>
                      <dd style={{ fontSize: '0.85rem', color: '#F5F5F7' }}>${movie.budget?.toLocaleString()}</dd>
                    </div>
                  )}
                  {movie.revenue > 0 && (
                    <div>
                      <dt style={{ fontSize: '0.7rem', color: '#71717A', marginBottom: '1px' }}>Revenue</dt>
                      <dd style={{ fontSize: '0.85rem', color: '#F5F5F7' }}>${movie.revenue?.toLocaleString()}</dd>
                    </div>
                  )}
                  {movie.number_of_seasons && (
                    <div>
                      <dt style={{ fontSize: '0.7rem', color: '#71717A', marginBottom: '1px' }}>Seasons</dt>
                      <dd style={{ fontSize: '0.85rem', color: '#F5F5F7' }}>{movie.number_of_seasons}</dd>
                    </div>
                  )}
                  {movie.number_of_episodes && (
                    <div>
                      <dt style={{ fontSize: '0.7rem', color: '#71717A', marginBottom: '1px' }}>Episodes</dt>
                      <dd style={{ fontSize: '0.85rem', color: '#F5F5F7' }}>{movie.number_of_episodes}</dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Production companies */}
              {companies.length > 0 && (
                <div className="card" style={{ padding: '1.25rem' }}>
                  <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#71717A', marginBottom: '0.75rem' }}>
                    Production
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {companies.map((c) => (
                      <span key={c.id} style={{ fontSize: '0.8rem', color: '#A1A1AA' }}>{c.name}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* TMDB attribution */}
              <a
                href={`https://www.themoviedb.org/${mediaType}/${movie.id}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                  fontSize: '0.75rem', color: '#71717A',
                  textDecoration: 'none', justifyContent: 'center',
                  padding: '0.5rem', borderRadius: '0.5rem',
                  border: '1px solid #2A2A38', transition: 'color 0.15s',
                }}
              >
                <ExternalLink size={12} /> View on TMDB
              </a>
            </aside>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
