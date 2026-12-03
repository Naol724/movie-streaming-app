import { useState, useEffect } from 'react';
import axios from '../../utils/axios.js';
import requests from '../../utils/requests.js';
import Classes from './Banner.module.css';
import { Play, Plus, Check, Info, ChevronLeft, ChevronRight, Star, Calendar } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { titleOf, yearOf } from '../../utils/tmdb.js';

const SLIDE_INTERVAL = 6000; // 6 seconds

export default function Banner() {
  const [movies,       setMovies]       = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [autoPlay,     setAutoPlay]     = useState(true);
  const [imageLoaded,  setImageLoaded]  = useState({});

  const { openMovie, toggleMyList, isInList, toast } = useApp();

  // ── Fetch trending for banner ─────────────────────────────────────────
  useEffect(() => {
    axios.get(requests.fetchTrending)
      .then(({ data }) => setMovies((data.results || []).slice(0, 6)))
      .catch(() => {});
  }, []);

  // ── Auto-advance ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!autoPlay || movies.length === 0) return;
    const id = setInterval(() => {
      setCurrentIndex((i) => (i + 1) % movies.length);
    }, SLIDE_INTERVAL);
    return () => clearInterval(id);
  }, [autoPlay, movies.length]);

  const pause  = () => setAutoPlay(false);
  const resume = () => setTimeout(() => setAutoPlay(true), 12000);

  const prev = () => { pause(); setCurrentIndex((i) => (i - 1 + movies.length) % movies.length); resume(); };
  const next = () => { pause(); setCurrentIndex((i) => (i + 1) % movies.length); resume(); };
  const goTo = (i) => { pause(); setCurrentIndex(i); resume(); };

  const truncate = (str, n) => str?.length > n ? str.slice(0, n - 1) + '…' : str;

  // ── Loading skeleton ──────────────────────────────────────────────────
  if (movies.length === 0) {
    return (
      <div className={Classes.banner_carousel}>
        <div className={Classes.loading}>
          <div className={Classes.loadingSpinner} />
          <p>Loading featured content…</p>
        </div>
      </div>
    );
  }

  const movie     = movies[currentIndex];
  const title     = titleOf(movie);
  const year      = yearOf(movie);
  const rating    = movie?.vote_average?.toFixed(1);
  const inList    = isInList(movie);
  const mediaType = movie?.media_type === 'tv' ? 'TV Series' : 'Movie';

  return (
    <div className={Classes.banner_carousel}>
      <div className={Classes.carousel_container}>
        {movies.map((m, idx) => (
          <div
            key={m.id}
            className={`${Classes.banner} ${idx === currentIndex ? Classes.active : ''}`}
            style={{
              backgroundImage:    `url(https://image.tmdb.org/t/p/original${m.backdrop_path})`,
              backgroundSize:     'cover',
              backgroundPosition: 'center 20%',
              backgroundRepeat:   'no-repeat',
            }}
          >
            {/* Content — only rendered for active slide */}
            {idx === currentIndex && (
              <div className={Classes.banner__contents}>
                {/* VYORA badge */}
                <div className={Classes.banner__badge}>
                  <svg width="10" height="10" viewBox="0 0 64 64" fill="none">
                    <path d="M12 20 L24 44 L32 28 L40 44 L52 20" stroke="#A78BFA" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  VYORA · {mediaType}
                </div>

                {/* Title */}
                <h1 className={Classes.banner__title}>{title}</h1>

                {/* Meta */}
                <div className={Classes.banner__meta}>
                  {year && (
                    <span>
                      <Calendar size={13} /> {year}
                    </span>
                  )}
                  {rating && parseFloat(rating) > 0 && (
                    <span>
                      <Star size={13} style={{ fill: '#F59E0B', color: '#F59E0B' }} /> {rating}
                    </span>
                  )}
                </div>

                {/* Overview */}
                <p className={Classes.banner__description}>
                  {truncate(m.overview, window.innerWidth < 640 ? 100 : 180)}
                </p>

                {/* Buttons */}
                <div className={Classes.banner__buttons}>
                  <button
                    className={`${Classes.banner__button} ${Classes.play}`}
                    onClick={() => openMovie(movie, { autoPlay: true })}
                  >
                    <Play size={18} fill="currentColor" /> Watch Trailer
                  </button>

                  <button
                    className={Classes.banner__button}
                    onClick={() => openMovie(movie)}
                  >
                    <Info size={18} /> More Info
                  </button>

                  <button
                    className={Classes.banner__button}
                    onClick={() => {
                      const added = toggleMyList(movie);
                      toast(added ? `Added "${title}" to My List` : `Removed "${title}" from My List`);
                    }}
                  >
                    {inList ? <Check size={18} /> : <Plus size={18} />}
                    {inList ? 'Saved' : 'My List'}
                  </button>
                </div>
              </div>
            )}
            <div className={Classes.banner__fadeBottom} />
          </div>
        ))}
      </div>

      {/* Nav arrows */}
      <button className={`${Classes.carousel_arrow} ${Classes.prev}`} onClick={prev} aria-label="Previous">
        <ChevronLeft size={20} />
      </button>
      <button className={`${Classes.carousel_arrow} ${Classes.next}`} onClick={next} aria-label="Next">
        <ChevronRight size={20} />
      </button>

      {/* Dots */}
      <div className={Classes.carousel_dots}>
        {movies.map((_, i) => (
          <button
            key={i}
            className={`${Classes.dot} ${i === currentIndex ? Classes.active : ''}`}
            onClick={() => goTo(i)}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>

      {/* Progress bar */}
      {autoPlay && (
        <div className={Classes.progress_container}>
          <div
            key={currentIndex}
            className={Classes.progress_bar}
            style={{ animationDuration: `${SLIDE_INTERVAL}ms` }}
          />
        </div>
      )}
    </div>
  );
}
