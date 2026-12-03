import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Settings, List, History, LogOut,
  Moon, Sun, Globe, Plus, Check, Heart,
} from 'lucide-react';

import { useAuth } from '../../features/auth/AuthContext.jsx';
import { useApp } from '../../context/AppContext.jsx';
import { watchlistApi, favoritesApi } from '../../services/api.js';
import Header from '../../components/Header/Header.jsx';
import Footer from '../../components/Footer/Footer.jsx';
import { posterUrl, titleOf, yearOf } from '../../utils/tmdb.js';

/* ─── Responsive CSS ────────────────────────────────────────── */
const GRID_CSS = `
  .media-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 0.75rem;
  }
  @media (min-width: 400px) {
    .media-grid { grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 0.875rem; }
  }
  @media (min-width: 600px) {
    .media-grid { grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 1rem; }
  }
  @media (min-width: 900px) {
    .media-grid { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 1.1rem; }
  }
  .media-card-title { font-size: 0.72rem; font-weight: 600; color: #F5F5F7; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
  .media-card-sub   { font-size: 0.65rem; color: #71717A; margin-top: 2px; }
  .tab-bar {
    display: flex;
    gap: 3px;
    background: #191922;
    border-radius: 12px;
    padding: 4px;
    overflow-x: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;
    margin-bottom: 1.25rem;
  }
  .tab-bar::-webkit-scrollbar { display: none; }
  .tab-btn {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 7px 12px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-size: 0.8rem;
    font-family: inherit;
    transition: all 0.15s;
    white-space: nowrap;
    flex-shrink: 0;
  }
  @media (min-width: 480px) {
    .tab-btn { padding: 8px 16px; font-size: 0.85rem; gap: 6px; }
  }
  .profile-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1.5rem;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  .profile-title {
    font-family: 'Lexend', sans-serif;
    font-weight: 700;
    font-size: clamp(1.1rem, 4vw, 1.5rem);
    color: #F5F5F7;
    margin: 0;
  }
  .signout-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    background: rgba(239,68,68,0.1);
    border: 1px solid rgba(239,68,68,0.3);
    color: #EF4444;
    border-radius: 8px;
    cursor: pointer;
    font-size: 0.82rem;
    font-weight: 500;
    font-family: inherit;
    transition: all 0.15s;
    white-space: nowrap;
  }
  .signout-btn:hover { background: rgba(239,68,68,0.2); }
`;

const TABS = [
  { id: 'account',   label: 'Account',     Icon: User    },
  { id: 'settings',  label: 'Settings',    Icon: Settings },
  { id: 'list',      label: 'My List',     Icon: List    },
  { id: 'favorites', label: 'Favorites',   Icon: Heart   },
  { id: 'history',   label: 'History',     Icon: History },
];

/* ─── Account tab ───────────────────────────────────────────── */
function AccountTab({ user, serverUser }) {
  const displayUser = serverUser || user;
  return (
    <div className="card" style={{ padding: '1.25rem', maxWidth: '480px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
        <div style={{
          width: '56px', height: '56px', borderRadius: '50%',
          background: 'linear-gradient(135deg,#8B5CF6,#6D28D9)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.3rem', fontWeight: 700, color: '#fff',
          fontFamily: 'Lexend, sans-serif', flexShrink: 0,
        }}>
          {displayUser?.name?.charAt(0)?.toUpperCase() || 'U'}
        </div>
        <div style={{ minWidth: 0 }}>
          <p style={{ fontWeight: 600, fontSize: '1rem', color: '#F5F5F7', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayUser?.name}</p>
          <p style={{ color: '#A1A1AA', fontSize: '0.8rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayUser?.email}</p>
          {displayUser?.role === 'ADMIN' && (
            <span style={{ marginTop: '4px', display: 'inline-block', padding: '1px 8px', borderRadius: '20px', background: 'rgba(139,92,246,0.2)', color: '#8B5CF6', fontSize: '0.65rem', fontWeight: 700 }}>Admin</span>
          )}
        </div>
      </div>
      <dl style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #2A2A38' }}>
          <dt style={{ color: '#71717A', fontSize: '0.82rem' }}>Account type</dt>
          <dd style={{ color: '#F5F5F7', fontSize: '0.82rem', fontWeight: 500 }}>{serverUser ? 'VYORA Account' : 'Demo Account'}</dd>
        </div>
        {displayUser?.createdAt && (
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <dt style={{ color: '#71717A', fontSize: '0.82rem' }}>Member since</dt>
            <dd style={{ color: '#F5F5F7', fontSize: '0.82rem' }}>{new Date(displayUser.createdAt).toLocaleDateString()}</dd>
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <dt style={{ color: '#71717A', fontSize: '0.82rem' }}>Role</dt>
          <dd style={{ color: '#F5F5F7', fontSize: '0.82rem' }}>{displayUser?.role || 'USER'}</dd>
        </div>
      </dl>
    </div>
  );
}

/* ─── Settings tab ──────────────────────────────────────────── */
function SettingsTab() {
  const { theme, language, setTheme, setLanguage } = useApp();
  const isDark = theme !== 'light';
  return (
    <div className="card" style={{ padding: '1.25rem', maxWidth: '480px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
        {/* Theme */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            {isDark ? <Moon size={17} color="#A1A1AA" style={{ flexShrink: 0 }} /> : <Sun size={17} color="#A1A1AA" style={{ flexShrink: 0 }} />}
            <div>
              <p style={{ color: '#F5F5F7', fontWeight: 500, fontSize: '0.875rem', margin: 0 }}>Appearance</p>
              <p style={{ color: '#71717A', fontSize: '0.75rem', margin: 0 }}>Dark / Light mode</p>
            </div>
          </div>
          <button onClick={() => setTheme(isDark ? 'light' : 'dark')} style={{
            width: '44px', height: '24px', borderRadius: '12px',
            background: isDark ? '#8B5CF6' : '#2A2A38',
            border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0,
          }}>
            <div style={{ position: 'absolute', top: '2px', left: isDark ? '22px' : '2px', width: '20px', height: '20px', borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }} />
          </button>
        </div>
        {/* Language */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <Globe size={17} color="#A1A1AA" style={{ flexShrink: 0 }} />
            <div>
              <p style={{ color: '#F5F5F7', fontWeight: 500, fontSize: '0.875rem', margin: 0 }}>Language</p>
              <p style={{ color: '#71717A', fontSize: '0.75rem', margin: 0 }}>Interface language</p>
            </div>
          </div>
          <select value={language} onChange={(e) => setLanguage(e.target.value)} style={{
            background: '#22222E', border: '1px solid #2A2A38', color: '#F5F5F7',
            padding: '5px 8px', borderRadius: '8px', fontSize: '0.8rem',
            cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0, maxWidth: '130px',
          }}>
            {['English','Spanish','French','German','Japanese','Korean','Portuguese','Arabic','Hindi','Chinese'].map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

/* ─── Shared responsive media card ──────────────────────────── */
function MediaCard({ id, type, title, imgSrc, subtitle, onNavigate, onRemove, removeLabel, onList, inList }) {
  const [hover, setHover] = useState(false);
  return (
    <div>
      {/* Poster */}
      <div
        className="card"
        style={{ aspectRatio: '2/3', overflow: 'hidden', position: 'relative', marginBottom: '5px', cursor: 'pointer', borderColor: hover ? 'rgba(139,92,246,0.4)' : '#2A2A38' }}
        onClick={onNavigate}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        {imgSrc
          ? <img src={imgSrc} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
          : (
            <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,#8B5CF6,#6D28D9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 700, color: '#fff', fontFamily: 'Lexend' }}>
              {title?.charAt(0)}
            </div>
          )}

        {/* Hover overlay — always visible on touch */}
        <div style={{
          position: 'absolute', inset: 0,
          background: hover ? 'linear-gradient(to top, rgba(16,16,20,0.9) 0%, transparent 55%)' : 'transparent',
          transition: 'background 0.2s',
          display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '6px', gap: '4px',
        }}>
          {hover && (
            <>
              {onList && (
                <button
                  onClick={(e) => { e.stopPropagation(); onList(); }}
                  style={{ width: '100%', padding: '4px', background: inList ? 'rgba(34,197,94,0.85)' : 'rgba(139,92,246,0.9)', border: 'none', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontSize: '0.62rem', fontWeight: 600, fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3px' }}
                >
                  {inList ? <Check size={9} /> : <Plus size={9} />}
                  {inList ? 'Saved' : 'Save'}
                </button>
              )}
              {onRemove && (
                <button
                  onClick={(e) => { e.stopPropagation(); onRemove(); }}
                  style={{ width: '100%', padding: '4px', background: 'rgba(239,68,68,0.85)', border: 'none', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontSize: '0.62rem', fontWeight: 600, fontFamily: 'inherit' }}
                >
                  {removeLabel || 'Remove'}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Title + subtitle */}
      <p className="media-card-title">{title}</p>
      {subtitle && <p className="media-card-sub">{subtitle}</p>}
    </div>
  );
}

/* ─── Generic media grid ─────────────────────────────────────── */
function MediaGrid({ items, loading, empty, onNavigate, onList, onRemove, removeLabel, isInList, getKey, getImg, getTitle, getSub, getSlug }) {
  if (loading) return (
    <div className="media-grid">
      {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ aspectRatio: '2/3', borderRadius: '10px' }} />)}
    </div>
  );
  if (!items || items.length === 0) return (
    <div style={{ padding: '2.5rem 1rem', textAlign: 'center', background: '#191922', borderRadius: '12px', border: '1px solid #2A2A38' }}>
      <p style={{ color: '#71717A', fontSize: '0.875rem' }}>{empty}</p>
    </div>
  );
  return (
    <div className="media-grid">
      {items.map((item) => (
        <MediaCard
          key={getKey(item)}
          title={getTitle(item)}
          imgSrc={getImg(item)}
          subtitle={getSub(item)}
          onNavigate={() => onNavigate(item)}
          onList={onList ? () => onList(item) : null}
          onRemove={onRemove ? () => onRemove(item) : null}
          removeLabel={removeLabel}
          inList={isInList ? isInList(item) : false}
        />
      ))}
    </div>
  );
}

/* ─── Clear history bar ──────────────────────────────────────── */
function ClearBar({ onClear }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.75rem' }}>
      <button onClick={onClear} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#EF4444', borderRadius: '8px', padding: '5px 12px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600, fontFamily: 'inherit' }}>
        Clear History
      </button>
    </div>
  );
}

/* ─── Main page ─────────────────────────────────────────────── */
export default function ProfilePage() {
  const navigate                       = useNavigate();
  const { user: serverUser, logout, isAuthenticated } = useAuth();
  const { account, signOut, myList, history, openMovie, toggleMyList, isInList, clearHistory, toast } = useApp();
  const [activeTab,       setActiveTab]       = useState('account');
  const [serverWatchlist, setServerWatchlist] = useState([]);
  const [serverFavorites, setServerFavorites] = useState([]);
  const [loadingLists,    setLoadingLists]    = useState(false);

  /* Load server watchlist + favorites when authenticated */
  useEffect(() => {
    if (!isAuthenticated) return;
    setLoadingLists(true);
    Promise.allSettled([watchlistApi.get(1), favoritesApi.get(1)])
      .then(([wl, fav]) => {
        if (wl.status  === 'fulfilled') setServerWatchlist(wl.value?.data?.data  || []);
        if (fav.status === 'fulfilled') setServerFavorites(fav.value?.data?.data || []);
      })
      .finally(() => setLoadingLists(false));
  }, [isAuthenticated]);

  const removeWatchlist = async (item) => {
    try { await watchlistApi.remove(item.tmdbId); setServerWatchlist((p) => p.filter((i) => i.tmdbId !== item.tmdbId)); toast('Removed from watchlist'); }
    catch { toast('Could not remove — try again'); }
  };

  const removeFavorite = async (item) => {
    try { await favoritesApi.remove(item.tmdbId); setServerFavorites((p) => p.filter((i) => i.tmdbId !== item.tmdbId)); toast('Removed from favorites'); }
    catch { toast('Could not remove — try again'); }
  };

  const handleLogout = async () => { if (isAuthenticated) await logout().catch(() => {}); signOut(); navigate('/'); };
  const handlePlay   = (m) => openMovie(m, { autoPlay: true });
  const handleList   = (m) => { const a = toggleMyList(m); toast(a ? `Added "${titleOf(m)}"` : 'Removed from My List'); };
  const handleClear  = () => { clearHistory(); toast('Watch history cleared'); };
  const goDetail     = (id, type) => navigate(`/movies/${type === 'tv' ? `tv-${id}` : id}`);

  const displayUser = serverUser || account;

  /* ── Helpers for server-side items ── */
  const svKey  = (i) => `${i.mediaType || i.media_type || 'movie'}-${i.tmdbId || i.id}`;
  const svImg  = (i) => (i.posterPath || i.poster_path) ? `https://image.tmdb.org/t/p/w185${i.posterPath || i.poster_path}` : null;
  const svTitle= (i) => i.title || i.name || '';
  const svSub  = (i) => i.mediaType === 'tv' ? 'TV Series' : 'Movie';
  const svNav  = (i) => { const t = i.mediaType || i.media_type || 'movie'; const id = i.tmdbId || i.id; goDetail(id, t); };

  /* ── Helpers for local (AppContext) items ── */
  const lcKey  = (m) => `${m.media_type || 'movie'}-${m.id}`;
  const lcImg  = (m) => posterUrl(m.poster_path, 'w185');
  const lcTitle= (m) => titleOf(m);
  const lcSub  = (m) => yearOf(m) || (m.media_type === 'tv' ? 'TV Series' : 'Movie');
  const lcNav  = (m) => { const t = m.media_type || 'movie'; goDetail(m.id, t); };

  /* ── Watchlist — use server if authenticated, else local ── */
  const watchItems = isAuthenticated ? serverWatchlist : myList;

  return (
    <div style={{ minHeight: '100vh', background: '#101014', color: '#F5F5F7', display: 'flex', flexDirection: 'column' }}>
      <style>{GRID_CSS}</style>
      <Header />

      <div style={{ paddingTop: '72px', flex: 1 }}>
        <div style={{ maxWidth: '1024px', margin: '0 auto', padding: '1.5rem 1rem 4rem' }}>

          {/* Page header */}
          <div className="profile-header">
            <h1 className="profile-title">{displayUser?.name}'s Profile</h1>
            <button className="signout-btn" onClick={handleLogout}>
              <LogOut size={14} /> Sign Out
            </button>
          </div>

          {/* Tab bar — horizontally scrollable on mobile */}
          <div className="tab-bar" role="tablist">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                role="tab"
                aria-selected={activeTab === id}
                onClick={() => setActiveTab(id)}
                className="tab-btn"
                style={{
                  background: activeTab === id ? '#8B5CF6' : 'transparent',
                  color:      activeTab === id ? '#fff' : '#A1A1AA',
                  fontWeight: activeTab === id ? 600 : 400,
                }}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="animate-fade-in">
            {activeTab === 'account' && <AccountTab user={account} serverUser={serverUser} />}

            {activeTab === 'settings' && <SettingsTab />}

            {activeTab === 'list' && (
              <MediaGrid
                items={watchItems}
                loading={loadingLists && isAuthenticated}
                empty="Your list is empty. Add any title using the + button."
                onNavigate={isAuthenticated ? svNav : lcNav}
                onList={isAuthenticated ? null : handleList}
                onRemove={isAuthenticated ? removeWatchlist : null}
                removeLabel="Remove"
                isInList={isInList}
                getKey={isAuthenticated ? svKey : lcKey}
                getImg={isAuthenticated ? svImg : lcImg}
                getTitle={isAuthenticated ? svTitle : lcTitle}
                getSub={isAuthenticated ? svSub : lcSub}
              />
            )}

            {activeTab === 'favorites' && (
              <MediaGrid
                items={serverFavorites}
                loading={loadingLists && isAuthenticated}
                empty={isAuthenticated ? 'No favorites yet. Use ♥ on any title.' : 'Sign in to see your favorites.'}
                onNavigate={svNav}
                onRemove={isAuthenticated ? removeFavorite : null}
                removeLabel="Unfavorite"
                isInList={isInList}
                getKey={svKey}
                getImg={svImg}
                getTitle={svTitle}
                getSub={svSub}
              />
            )}

            {activeTab === 'history' && (
              <>
                {history.length > 0 && <ClearBar onClear={handleClear} />}
                <MediaGrid
                  items={history}
                  loading={false}
                  empty="No watch history yet."
                  onNavigate={lcNav}
                  onList={handleList}
                  isInList={isInList}
                  getKey={lcKey}
                  getImg={lcImg}
                  getTitle={lcTitle}
                  getSub={lcSub}
                />
              </>
            )}
          </div>

        </div>
      </div>
      <Footer />
    </div>
  );
}
