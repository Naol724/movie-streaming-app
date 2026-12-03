import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu, X, Search as SearchIcon, Film, Tv, Home,
  Bookmark, ShieldCheck, User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { searchMulti, titleOf, yearOf } from '../../utils/tmdb.js';
import Notifications from '../Notifications/Notifications.jsx';
import UserProfile from '../UserProfile/UserProfile.jsx';

/* ─── All nav links (desktop + mobile) ─────────────────────── */
const NAV_LINKS = [
  { key: 'home',    label: 'Home',      Icon: Home,       path: '/' },
  { key: 'movies',  label: 'Movies',    Icon: Film,       path: '/search?cat=movies' },
  { key: 'tv',      label: 'TV Shows',  Icon: Tv,         path: '/search?cat=tv' },
  { key: 'mylist',  label: 'My List',   Icon: Bookmark,   path: '/profile' },
  // Admin always present — everyone can navigate there (page handles role check)
  { key: 'admin',   label: 'Admin',     Icon: ShieldCheck, path: '/admin' },
];

/* ─── Mobile inline search ──────────────────────────────────── */
function InlineSearch({ onClose }) {
  const { setSearchQuery } = useApp();
  const navigate  = useNavigate();
  const inputRef  = useRef(null);
  const [term,     setTerm]     = useState('');
  const [results,  setResults]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [showDrop, setShowDrop] = useState(false);

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    const q = term.trim();
    if (q.length < 2) { setResults([]); setShowDrop(false); return; }
    let cancelled = false;
    setLoading(true);
    const id = setTimeout(async () => {
      try {
        const res = await searchMulti(q);
        if (!cancelled) { setResults(res.slice(0, 6)); setShowDrop(true); }
      } catch { /* ignore */ }
      finally { if (!cancelled) setLoading(false); }
    }, 350);
    return () => { cancelled = true; clearTimeout(id); };
  }, [term]);

  const submit = (e) => {
    e?.preventDefault();
    const q = term.trim();
    if (!q) return;
    setSearchQuery(q);
    setShowDrop(false);
    onClose?.();
    navigate('/search?q=' + encodeURIComponent(q));
  };

  return (
    <div style={{ position: 'relative' }}>
      <form onSubmit={submit} style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        background: '#191922', border: '1px solid #8B5CF6',
        borderRadius: '10px', padding: '10px 14px',
        boxShadow: '0 0 0 3px rgba(139,92,246,0.15)',
      }}>
        <SearchIcon size={16} color="#8B5CF6" style={{ flexShrink: 0 }} />
        <input
          ref={inputRef}
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search movies, TV shows…"
          style={{
            flex: 1, background: 'none', border: 'none', outline: 'none',
            color: '#F5F5F7', fontSize: '0.95rem', fontFamily: 'inherit',
          }}
        />
        {loading && (
          <div style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid rgba(139,92,246,0.25)', borderTopColor: '#8B5CF6', animation: 'spin 0.8s linear infinite', flexShrink: 0 }} />
        )}
        {term && !loading && (
          <button type="button" onClick={() => { setTerm(''); setShowDrop(false); inputRef.current?.focus(); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#71717A', display: 'flex', alignItems: 'center', padding: 0 }}>
            <X size={15} />
          </button>
        )}
      </form>

      {showDrop && results.length > 0 && (
        <div className="search-dropdown" style={{ width: '100%', marginTop: '4px' }} onMouseDown={(e) => e.preventDefault()}>
          {results.map((item) => {
            const img = item.poster_path ? `https://image.tmdb.org/t/p/w92${item.poster_path}` : null;
            return (
              <button key={`${item.media_type}-${item.id}`} className="search-result-item" onClick={() => {
                setShowDrop(false); onClose?.();
                navigate(`/movies/${item.media_type === 'tv' ? `tv-${item.id}` : item.id}`);
              }}>
                {img
                  ? <img src={img} alt="" className="search-result-thumb" />
                  : <div className="search-result-thumb" style={{ background: '#22222E', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#71717A' }}>{titleOf(item).charAt(0)}</div>}
                <div>
                  <p className="search-result-name">{titleOf(item)}</p>
                  <p className="search-result-meta">{item.media_type === 'tv' ? 'TV Series' : 'Movie'}{yearOf(item) ? ` · ${yearOf(item)}` : ''}</p>
                </div>
              </button>
            );
          })}
          <button className="search-see-all" onClick={submit}>See all results for "{term}"</button>
        </div>
      )}
    </div>
  );
}

/* ─── Desktop search bar ────────────────────────────────────── */
function DesktopSearchBar() {
  const { setSearchQuery } = useApp();
  const navigate     = useNavigate();
  const inputRef     = useRef(null);
  const containerRef = useRef(null);
  const [term,     setTerm]     = useState('');
  const [results,  setResults]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [showDrop, setShowDrop] = useState(false);
  const [focused,  setFocused]  = useState(false);

  useEffect(() => {
    const q = term.trim();
    if (q.length < 2) { setResults([]); setShowDrop(false); return; }
    let cancelled = false;
    setLoading(true);
    const id = setTimeout(async () => {
      try {
        const res = await searchMulti(q);
        if (!cancelled) { setResults(res.slice(0, 7)); setShowDrop(true); }
      } catch { /* ignore */ }
      finally { if (!cancelled) setLoading(false); }
    }, 350);
    return () => { cancelled = true; clearTimeout(id); };
  }, [term]);

  useEffect(() => {
    const handler = (e) => {
      if (!containerRef.current?.contains(e.target)) { setShowDrop(false); setFocused(false); }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const submit = (e) => {
    e?.preventDefault();
    const q = term.trim();
    if (!q) return;
    setSearchQuery(q);
    setShowDrop(false);
    navigate('/search?q=' + encodeURIComponent(q));
  };

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <form onSubmit={submit} style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        background: focused ? '#191922' : 'rgba(25,25,34,0.6)',
        border: `1px solid ${focused ? '#8B5CF6' : '#2A2A38'}`,
        borderRadius: '8px', padding: '6px 12px',
        transition: 'all 0.2s',
        width: focused ? '220px' : '160px',
        boxShadow: focused ? '0 0 0 3px rgba(139,92,246,0.15)' : 'none',
      }}>
        <SearchIcon size={15} color={focused ? '#8B5CF6' : '#71717A'} style={{ flexShrink: 0 }} />
        <input
          ref={inputRef}
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          onFocus={() => { setFocused(true); if (term.trim().length > 1) setShowDrop(true); }}
          onBlur={() => setFocused(false)}
          placeholder="Search…"
          style={{
            flex: 1, background: 'none', border: 'none', outline: 'none',
            color: '#F5F5F7', fontSize: '0.85rem', fontFamily: 'inherit', minWidth: 0,
          }}
        />
        {loading && <div style={{ width: 12, height: 12, borderRadius: '50%', border: '2px solid rgba(139,92,246,0.25)', borderTopColor: '#8B5CF6', animation: 'spin 0.8s linear infinite', flexShrink: 0 }} />}
        {term && !loading && (
          <button type="button" onClick={() => { setTerm(''); setShowDrop(false); inputRef.current?.focus(); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#71717A', display: 'flex', alignItems: 'center', padding: 0 }}>
            <X size={13} />
          </button>
        )}
      </form>

      {showDrop && results.length > 0 && (
        <div className="search-dropdown" style={{ width: '280px', right: 0 }} onMouseDown={(e) => e.preventDefault()}>
          {results.map((item) => {
            const img  = item.poster_path ? `https://image.tmdb.org/t/p/w92${item.poster_path}` : null;
            const yr   = (() => { const d = item.release_date || item.first_air_date; return d ? new Date(d).getFullYear() : ''; })();
            return (
              <button key={`${item.media_type}-${item.id}`} className="search-result-item" onClick={() => {
                setShowDrop(false);
                navigate(`/movies/${item.media_type === 'tv' ? `tv-${item.id}` : item.id}`);
              }}>
                {img
                  ? <img src={img} alt="" className="search-result-thumb" />
                  : <div className="search-result-thumb" style={{ background: '#22222E', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#71717A' }}>{titleOf(item).charAt(0)}</div>}
                <div>
                  <p className="search-result-name">{titleOf(item)}</p>
                  <p className="search-result-meta">{item.media_type === 'tv' ? 'TV Series' : 'Movie'}{yr ? ` · ${yr}` : ''}</p>
                </div>
              </button>
            );
          })}
          <button className="search-see-all" onClick={submit}>See all results for "{term}"</button>
        </div>
      )}
    </div>
  );
}

/* ─── Main Header ────────────────────────────────────────────── */
export default function Header() {
  const [scrolled,     setScrolled]     = useState(false);
  const [mobileOpen,   setMobileOpen]   = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const headerRef = useRef(null);
  const location  = useLocation();
  const { myList } = useApp();
  const { isAdmin } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen && !mobileSearch) return;
    const handler = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMobileOpen(false); setMobileSearch(false);
      }
    };
    setTimeout(() => document.addEventListener('click', handler), 100);
    return () => document.removeEventListener('click', handler);
  }, [mobileOpen, mobileSearch]);

  useEffect(() => { setMobileOpen(false); setMobileSearch(false); }, [location.pathname, location.search]);

  const isActive = (path) => {
    const base = path.split('?')[0];
    const cat  = new URLSearchParams(path.split('?')[1] || '').get('cat');
    if (base === '/') return location.pathname === '/';
    if (cat && location.pathname === '/search') return new URLSearchParams(location.search).get('cat') === cat;
    return location.pathname.startsWith(base);
  };

  const navLinkStyle = (path) => ({
    display: 'flex', alignItems: 'center', gap: '6px',
    padding: '6px 13px', borderRadius: '8px',
    fontSize: '0.875rem', fontWeight: 500,
    textDecoration: 'none', transition: 'all 0.15s',
    background: isActive(path) ? 'rgba(139,92,246,0.15)' : 'transparent',
    color: isActive(path) ? '#A78BFA' : '#A1A1AA',
    border: `1px solid ${isActive(path) ? 'rgba(139,92,246,0.3)' : 'transparent'}`,
    whiteSpace: 'nowrap',
  });

  return (
    <header
      ref={headerRef}
      style={{
        position: 'fixed', top: 0, left: 0, right: 0,
        zIndex: 'var(--z-sticky)',
        background: (scrolled || mobileOpen || mobileSearch)
          ? 'rgba(16,16,20,0.98)'
          : 'linear-gradient(to bottom, rgba(16,16,20,0.92) 0%, transparent 100%)',
        borderBottom: (scrolled || mobileOpen || mobileSearch) ? '1px solid #2A2A38' : 'none',
        backdropFilter: (scrolled || mobileOpen || mobileSearch) ? 'blur(14px)' : 'none',
        boxShadow: scrolled ? '0 4px 24px rgba(0,0,0,0.5)' : 'none',
        transition: 'background 0.3s, border-color 0.3s, box-shadow 0.3s',
      }}
    >
      {/* ── Top bar ─────────────────────────────────────── */}
      <div style={{
        maxWidth: '1536px', margin: '0 auto', padding: '0 1.25rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: '64px', gap: '0.75rem',
      }}>

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', flexShrink: 0 }} aria-label="VYORA home">
          <svg width="26" height="26" viewBox="0 0 64 64" fill="none">
            <path d="M12 20 L24 44 L32 28 L40 44 L52 20" stroke="#8B5CF6" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="32" cy="32" r="3.5" fill="#8B5CF6" opacity="0.6"/>
          </svg>
          <span style={{
            fontFamily: 'Lexend, sans-serif', fontWeight: 800, fontSize: '1.35rem',
            letterSpacing: '-0.02em',
            background: 'linear-gradient(135deg, #8B5CF6, #A78BFA)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>VYORA</span>
        </Link>

        {/* ── Desktop nav — ALL links including Admin ───── */}
        <nav className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '2px', flex: 1, justifyContent: 'center' }}>
          {NAV_LINKS.map(({ key, label, Icon, path }) => (
            <Link key={key} to={path} style={navLinkStyle(path)}>
              <Icon size={14} />
              {label}
              {key === 'mylist' && myList.length > 0 && (
                <span style={{ background: '#8B5CF6', color: '#fff', fontSize: '0.58rem', fontWeight: 700, padding: '1px 5px', borderRadius: '10px', lineHeight: 1.5 }}>
                  {myList.length}
                </span>
              )}
              {/* Accent badge on Admin when user is admin */}
              {key === 'admin' && isAdmin && (
                <span style={{ background: 'rgba(139,92,246,0.25)', color: '#A78BFA', fontSize: '0.55rem', fontWeight: 700, padding: '1px 5px', borderRadius: '10px', border: '1px solid rgba(139,92,246,0.4)' }}>
                  ADMIN
                </span>
              )}
            </Link>
          ))}
        </nav>

        {/* ── Desktop right: search + notifications + profile ─ */}
        <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          <DesktopSearchBar />
          <Notifications />
          <UserProfile />
        </div>

        {/* ── Mobile right: search icon + hamburger ──────── */}
        <div className="show-mobile" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            onClick={() => { setMobileSearch((s) => !s); setMobileOpen(false); }}
            style={{
              background: mobileSearch ? 'rgba(139,92,246,0.15)' : 'none',
              border: `1px solid ${mobileSearch ? 'rgba(139,92,246,0.4)' : 'transparent'}`,
              borderRadius: '8px', cursor: 'pointer',
              color: mobileSearch ? '#A78BFA' : '#A1A1AA',
              padding: '7px', display: 'flex', alignItems: 'center', transition: 'all 0.15s',
            }}
            aria-label="Search"
          >
            <SearchIcon size={20} />
          </button>

          <Notifications />

          <button
            onClick={() => { setMobileOpen((o) => !o); setMobileSearch(false); }}
            style={{
              background: mobileOpen ? 'rgba(139,92,246,0.15)' : 'none',
              border: `1px solid ${mobileOpen ? 'rgba(139,92,246,0.4)' : 'transparent'}`,
              borderRadius: '8px', cursor: 'pointer',
              color: mobileOpen ? '#A78BFA' : '#A1A1AA',
              padding: '7px', display: 'flex', alignItems: 'center', transition: 'all 0.15s',
            }}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* ── Mobile search bar ────────────────────────────── */}
      {mobileSearch && (
        <div style={{
          borderTop: '1px solid #2A2A38',
          background: 'rgba(16,16,20,0.98)',
          backdropFilter: 'blur(14px)',
          padding: '0.75rem 1.25rem',
          animation: 'slideDown 0.2s ease',
        }}>
          <InlineSearch onClose={() => setMobileSearch(false)} />
        </div>
      )}

      {/* ── Mobile nav menu ──────────────────────────────── */}
      {mobileOpen && (
        <div style={{
          borderTop: '1px solid #2A2A38',
          background: 'rgba(16,16,20,0.98)',
          backdropFilter: 'blur(14px)',
          animation: 'slideDown 0.2s ease',
        }}>
          <div style={{ padding: '0.75rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>

            {/* All nav links */}
            {NAV_LINKS.map(({ key, label, Icon, path }) => (
              <Link key={key} to={path} style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '11px 14px', borderRadius: '10px',
                fontSize: '0.95rem', fontWeight: 500,
                textDecoration: 'none', transition: 'background 0.15s, color 0.15s',
                background: isActive(path) ? 'rgba(139,92,246,0.15)' : 'transparent',
                color: isActive(path) ? '#A78BFA' : '#E4E4E7',
                border: `1px solid ${isActive(path) ? 'rgba(139,92,246,0.25)' : 'transparent'}`,
              }}>
                {/* Icon box */}
                <span style={{
                  width: '34px', height: '34px', borderRadius: '9px', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: isActive(path) ? 'rgba(139,92,246,0.2)' : '#22222E',
                }}>
                  <Icon size={17} color={isActive(path) ? '#A78BFA' : '#71717A'} />
                </span>

                {/* Label */}
                <span style={{ flex: 1 }}>{label}</span>

                {/* Badges */}
                {key === 'mylist' && myList.length > 0 && (
                  <span style={{ background: '#8B5CF6', color: '#fff', fontSize: '0.68rem', fontWeight: 700, padding: '2px 8px', borderRadius: '10px' }}>
                    {myList.length}
                  </span>
                )}
                {key === 'admin' && (
                  <span style={{
                    fontSize: '0.65rem', fontWeight: 700, padding: '2px 7px', borderRadius: '10px',
                    background: isAdmin ? 'rgba(139,92,246,0.2)' : 'rgba(42,42,56,0.8)',
                    color: isAdmin ? '#A78BFA' : '#71717A',
                    border: `1px solid ${isAdmin ? 'rgba(139,92,246,0.35)' : '#2A2A38'}`,
                  }}>
                    {isAdmin ? 'ADMIN' : 'Dashboard'}
                  </span>
                )}
              </Link>
            ))}

            {/* Divider */}
            <div style={{ height: '1px', background: '#2A2A38', margin: '6px 0' }} />

            {/* Account row — UserProfile dropdown only, no extra label */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '8px 14px', borderRadius: '10px',
            }}>
              {/* Icon box */}
              <span style={{
                width: '34px', height: '34px', borderRadius: '9px', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: '#22222E',
              }}>
                <User size={17} color="#71717A" />
              </span>
              {/* Label */}
              <span style={{ fontSize: '0.95rem', fontWeight: 500, color: '#E4E4E7', flex: 1 }}>Account</span>
              {/* UserProfile trigger — just the avatar + chevron, contained here */}
              <UserProfile />
            </div>

          </div>
        </div>
      )}
    </header>
  );
}
