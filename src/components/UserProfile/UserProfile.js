import React, { useState, useEffect } from 'react';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import SettingsIcon from '@mui/icons-material/Settings';
import HelpIcon from '@mui/icons-material/Help';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import EditIcon from '@mui/icons-material/Edit';
import FavoriteIcon from '@mui/icons-material/Favorite';
import HistoryIcon from '@mui/icons-material/History';
import PaymentIcon from '@mui/icons-material/Payment';
import SecurityIcon from '@mui/icons-material/Security';
import NotificationsIcon from '@mui/icons-material/Notifications';
import LanguageIcon from '@mui/icons-material/Language';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import StarIcon from '@mui/icons-material/Star';
import DownloadIcon from '@mui/icons-material/Download';
import { useApp } from '../../context/AppContext';
import './UserProfile.css';

const UserProfile = () => {
  const {
    account,
    activeProfile,
    myList,
    downloads,
    history,
    theme,
    setTheme,
    setPanel,
    signOut,
    toast,
  } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const darkMode = theme !== 'light';

  const openPanel = (name) => {
    setIsOpen(false);
    setPanel(name);
  };

  const toggleDarkMode = () => {
    const next = darkMode ? 'light' : 'dark';
    setTheme(next);
    toast(next === 'dark' ? 'Dark mode on' : 'Light mode on');
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.user-profile-container')) {
        setIsOpen(false);
      }
    };
    const handleEscapeKey = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscapeKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, []);

  const initial = (activeProfile?.name || account.name || 'U').charAt(0).toUpperCase();

  return (
    <div className="user-profile-container">
      <div className="user-profile-trigger" onClick={() => setIsOpen(!isOpen)}>
        <div className="user-avatar" style={{ background: activeProfile?.color || '#e50914' }}>
          <span className="avatar-letter">{initial}</span>
        </div>
        <ArrowDropDownIcon className={`dropdown-arrow ${isOpen ? 'open' : ''}`} />
      </div>

      {isOpen && (
        <div className="user-profile-dropdown">
          <div className="dropdown-header">
            <div className="user-info">
              <div className="user-avatar-large" style={{ background: activeProfile?.color || '#e50914' }}>
                <span className="avatar-letter large">{initial}</span>
              </div>
              <div className="user-details">
                <div className="user-name">{account.name}</div>
                <div className="user-plan">
                  <StarIcon className="plan-icon" />
                  {account.plan} Plan
                </div>
                <div className="user-stats">
                  Watching as {activeProfile?.name} · {history.length} played
                </div>
              </div>
            </div>
          </div>

          <div className="dropdown-menu">
            <div className="menu-section">
              <div className="section-title">Profile & Preferences</div>
              <div className="menu-item" onClick={() => openPanel('profiles')}>
                <EditIcon />
                <span>Manage Profiles</span>
              </div>
              <div className="menu-item" onClick={() => openPanel('mylist')}>
                <FavoriteIcon />
                <span>My List ({myList.length})</span>
              </div>
              <div className="menu-item" onClick={() => openPanel('history')}>
                <HistoryIcon />
                <span>Watch History</span>
              </div>
              <div className="menu-item" onClick={() => openPanel('downloads')}>
                <DownloadIcon />
                <span>Downloads ({downloads.length})</span>
              </div>
            </div>

            <div className="menu-separator"></div>

            <div className="menu-section">
              <div className="section-title">Account & Settings</div>
              <div className="menu-item" onClick={() => openPanel('account')}>
                <SettingsIcon />
                <span>Account Settings</span>
              </div>
              <div className="menu-item" onClick={() => openPanel('billing')}>
                <PaymentIcon />
                <span>Billing & Payments</span>
              </div>
              <div className="menu-item" onClick={() => openPanel('privacy')}>
                <SecurityIcon />
                <span>Privacy & Security</span>
              </div>
              <div className="menu-item" onClick={() => openPanel('notifications')}>
                <NotificationsIcon />
                <span>Notifications</span>
              </div>
              <div className="menu-item" onClick={() => openPanel('language')}>
                <LanguageIcon />
                <span>Language & Region</span>
              </div>
            </div>

            <div className="menu-separator"></div>

            <div className="menu-section">
              <div className="section-title">Appearance</div>
              <div className="menu-item theme-toggle" onClick={toggleDarkMode}>
                {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
                <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
                <div className={`toggle-switch ${darkMode ? 'dark' : 'light'}`}>
                  <div className="toggle-slider"></div>
                </div>
              </div>
            </div>

            <div className="menu-separator"></div>

            <div className="menu-section">
              <div className="menu-item" onClick={() => openPanel('help')}>
                <HelpIcon />
                <span>Help Center</span>
              </div>
              <div
                className="menu-item signout"
                onClick={() => {
                  setIsOpen(false);
                  signOut();
                  toast('Signed out');
                }}
              >
                <ExitToAppIcon />
                <span>Sign Out</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
