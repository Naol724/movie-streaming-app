import { useState, useEffect } from 'react';
import {
  ChevronDown, Settings, HelpCircle, LogOut, List,
  History, CreditCard, ShieldCheck, Bell, Globe,
  Moon, Sun, Download, ChevronRight, User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';

export default function UserProfile() {
  const {
    account, activeProfile, myList, downloads, history,
    theme, setTheme, setPanel, signOut, toast,
  } = useApp();
  const { logout: serverLogout, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const isDark = theme !== 'light';

  const initial = (activeProfile?.name || account?.name || 'U').charAt(0).toUpperCase();

  const open  = (panel) => { setIsOpen(false); setPanel(panel); };
  const close = () => setIsOpen(false);

  const toggleTheme = () => {
    const next = isDark ? 'light' : 'dark';
    setTheme(next);
    toast(next === 'dark' ? 'Dark mode on' : 'Light mode on');
  };

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (!e.target.closest('.user-profile-container')) setIsOpen(false);
    };
    const esc = (e) => { if (e.key === 'Escape') setIsOpen(false); };
    document.addEventListener('mousedown', handler);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('keydown', esc);
    };
  }, [isOpen]);

  return (
    <div className="user-profile-container">
      <button
        className="user-profile-trigger"
        onClick={() => setIsOpen((o) => !o)}
        aria-expanded={isOpen}
        aria-label="Account menu"
      >
        <div
          className="user-avatar"
          style={{ background: activeProfile?.color || 'linear-gradient(135deg,#8B5CF6,#6D28D9)' }}
        >
          {initial}
        </div>
        <ChevronDown
          size={14}
          style={{
            color: '#71717A',
            transform: isOpen ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.2s',
          }}
        />
      </button>

      {isOpen && (
        <div className="user-dropdown">
          {/* User info */}
          <div className="dropdown-user-info">
            <div
              className="user-avatar-large"
              style={{ background: activeProfile?.color || 'linear-gradient(135deg,#8B5CF6,#6D28D9)' }}
            >
              {initial}
            </div>
            <div className="user-info-text">
              <p>{activeProfile?.name || account?.name}</p>
              <span>{account?.email}</span>
            </div>
          </div>

          <div className="dropdown-menu">
            {/* Manage profiles */}
            <button className="menu-item" onClick={() => open('profiles')}>
              <User size={15} /> Manage Profiles
            </button>
            <button className="menu-item" onClick={() => open('mylist')}>
              <List size={15} /> My List
              {myList.length > 0 && (
                <span className="menu-item-badge">{myList.length}</span>
              )}
            </button>
            <button className="menu-item" onClick={() => open('history')}>
              <History size={15} /> Watch History
              {history.length > 0 && (
                <span className="menu-item-badge">{history.length}</span>
              )}
            </button>
            <button className="menu-item" onClick={() => open('downloads')}>
              <Download size={15} /> Downloads
              {downloads.length > 0 && (
                <span className="menu-item-badge">{downloads.length}</span>
              )}
            </button>

            <div className="dropdown-divider" />

            <button className="menu-item" onClick={() => open('account')}>
              <Settings size={15} /> Account Settings
            </button>
            <button className="menu-item" onClick={() => open('billing')}>
              <CreditCard size={15} /> Billing &amp; Plans
            </button>
            <button className="menu-item" onClick={() => open('notifications')}>
              <Bell size={15} /> Notifications
            </button>
            <button className="menu-item" onClick={() => open('language')}>
              <Globe size={15} /> Language
            </button>
            <button className="menu-item" onClick={() => open('privacy')}>
              <ShieldCheck size={15} /> Privacy &amp; Security
            </button>
            <button className="menu-item" onClick={() => open('help')}>
              <HelpCircle size={15} /> Help Center
            </button>

            <div className="dropdown-divider" />

            {/* Theme toggle */}
            <div className="theme-toggle-row" onClick={toggleTheme}>
              {isDark ? <Moon size={15} /> : <Sun size={15} />}
              <span style={{ flex: 1, textAlign: 'left', fontSize: '0.82rem', color: '#A1A1AA' }}>
                {isDark ? 'Dark Mode' : 'Light Mode'}
              </span>
              <div className={`theme-toggle-pill${isDark ? ' active' : ''}`} />
            </div>

            <div className="dropdown-divider" />

            <button
              className="menu-item signout"
              onClick={async () => {
                close();
                if (isAuthenticated) { try { await serverLogout(); } catch { /* ignore */ } }
                signOut();
              }}
            >
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
