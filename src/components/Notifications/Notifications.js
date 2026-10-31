import React, { useEffect, useState } from 'react';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import NotificationsIcon from '@mui/icons-material/Notifications';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import FavoriteIcon from '@mui/icons-material/Favorite';
import NewReleasesIcon from '@mui/icons-material/NewReleases';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import CloseIcon from '@mui/icons-material/Close';
import { useApp } from '../../context/AppContext';
import { searchMulti } from '../../utils/tmdb';
import './Notifications.css';

const Notifications = () => {
  const {
    notifications,
    notificationPrefs,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
    openMovie,
    toast,
  } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [openingId, setOpeningId] = useState(null);

  const visible = notifications.filter((item) => notificationPrefs[item.type] !== false);
  const unreadCount = visible.filter((item) => !item.read).length;

  const handleNotificationClick = async (notification) => {
    markNotificationRead(notification.id);
    setOpeningId(notification.id);
    try {
      const results = await searchMulti(notification.query);
      const match = results.find((item) => item.media_type === notification.media_type) || results[0];
      if (!match) {
        toast('That title is not available right now');
        return;
      }
      setIsOpen(false);
      openMovie(match);
    } catch (error) {
      toast('Could not open that notification');
    } finally {
      setOpeningId(null);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.notifications-container')) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getNotificationIcon = (iconType) => {
    if (iconType === 'reminder') return <PlayArrowIcon />;
    if (iconType === 'wishlist') return <FavoriteIcon />;
    if (iconType === 'recommendation') return <TrendingUpIcon />;
    return <NewReleasesIcon />;
  };

  return (
    <div className="notifications-container">
      <div className="notifications-trigger" onClick={() => setIsOpen(!isOpen)}>
        {unreadCount > 0 ? (
          <NotificationsIcon className="notifications-icon active" />
        ) : (
          <NotificationsNoneIcon className="notifications-icon" />
        )}
        {unreadCount > 0 && (
          <div className="notification-badge">{unreadCount}</div>
        )}
      </div>

      {isOpen && (
        <div className="notifications-dropdown">
          <div className="dropdown-header">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button className="mark-all-read" onClick={markAllNotificationsRead}>
                Mark all as read
              </button>
            )}
          </div>

          <div className="notifications-list">
            {visible.length > 0 ? (
              visible.map((notification) => (
                <div
                  key={notification.id}
                  className={`notification-item ${!notification.read ? 'unread' : ''}`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="notification-icon">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="notification-content">
                    <div className="notification-title">{notification.title}</div>
                    <div className="notification-message">
                      {openingId === notification.id ? 'Opening title...' : notification.message}
                    </div>
                    <div className="notification-time">{notification.time}</div>
                  </div>
                  {!notification.read && <div className="unread-dot"></div>}
                  <button
                    type="button"
                    className="dismiss-notification"
                    aria-label="Dismiss notification"
                    onClick={(event) => {
                      event.stopPropagation();
                      dismissNotification(notification.id);
                    }}
                  >
                    <CloseIcon />
                  </button>
                </div>
              ))
            ) : (
              <div className="no-notifications">
                <NotificationsNoneIcon />
                <span>No notifications</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;
