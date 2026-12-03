import { useEffect, useState } from 'react';
import { Bell, BellOff, Play, Heart, Sparkles, TrendingUp, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { searchMulti } from '../../utils/tmdb.js';

const ICON_MAP = {
  reminder:       <Play      size={14} />,
  wishlist:       <Heart     size={14} />,
  new_release:    <Sparkles  size={14} />,
  recommendation: <TrendingUp size={14} />,
};
const COLOR_MAP = {
  reminder:       { bg: 'rgba(59,130,246,0.2)',  color: '#93C5FD' },
  wishlist:       { bg: 'rgba(239,68,68,0.2)',   color: '#FCA5A5' },
  new_release:    { bg: 'rgba(139,92,246,0.2)',  color: '#A78BFA' },
  recommendation: { bg: 'rgba(34,197,94,0.2)',   color: '#86EFAC' },
};

export default function Notifications() {
  const {
    notifications, notificationPrefs,
    markNotificationRead, markAllNotificationsRead, dismissNotification,
    openMovie, toast,
  } = useApp();

  const [isOpen,    setIsOpen]    = useState(false);
  const [openingId, setOpeningId] = useState(null);

  const visible     = notifications.filter((n) => notificationPrefs[n.type] !== false);
  const unreadCount = visible.filter((n) => !n.read).length;

  const handleClick = async (n) => {
    markNotificationRead(n.id);
    setOpeningId(n.id);
    try {
      const results = await searchMulti(n.query);
      const match   = results.find((r) => r.media_type === n.media_type) || results[0];
      if (!match) { toast('That title is not available right now'); return; }
      setIsOpen(false);
      openMovie(match);
    } catch {
      toast('Could not open that notification');
    } finally {
      setOpeningId(null);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (!e.target.closest('.notifications-container')) setIsOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  return (
    <div className="notifications-container">
      <button
        className="notifications-btn"
        onClick={() => setIsOpen((o) => !o)}
        aria-label={`Notifications${unreadCount ? ` (${unreadCount} unread)` : ''}`}
      >
        {unreadCount > 0 ? <Bell size={20} /> : <BellOff size={20} />}
        {unreadCount > 0 && (
          <span className="notifications-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notifications-dropdown">
          <div className="notifications-header">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button className="notifications-mark-all" onClick={markAllNotificationsRead}>
                Mark all read
              </button>
            )}
          </div>

          <div className="notifications-list">
            {visible.length === 0 ? (
              <div className="notifications-empty">No notifications</div>
            ) : (
              visible.map((n) => {
                const col = COLOR_MAP[n.type] || COLOR_MAP.new_release;
                return (
                  <button
                    key={n.id}
                    className={`notification-item${!n.read ? ' unread' : ''}`}
                    onClick={() => handleClick(n)}
                    disabled={openingId === n.id}
                  >
                    <div
                      className="notification-icon"
                      style={{ background: col.bg, color: col.color }}
                    >
                      {ICON_MAP[n.type] || <Sparkles size={14} />}
                    </div>
                    <div className="notification-content">
                      <p className="notification-title">{n.title}</p>
                      <p className="notification-message">{n.message}</p>
                      <p className="notification-time">{n.time}</p>
                    </div>
                    {!n.read && <div className="notification-unread-dot" />}
                    <button
                      className="notification-dismiss"
                      onClick={(e) => { e.stopPropagation(); dismissNotification(n.id); }}
                      aria-label="Dismiss"
                    >
                      <X size={12} />
                    </button>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
