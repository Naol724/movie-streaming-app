import React, { createContext, useContext, useEffect, useState } from 'react';
import { compactTitle, mediaTypeOf } from '../utils/tmdb';
import { languageCode } from '../utils/i18n';

const STORAGE_KEY = 'vyora-state-v1';
const AppContext = createContext(null);

const defaultNotifications = [
  {
    id: 1,
    type: 'new_release',
    title: 'New episode available',
    message: 'Stranger Things is ready when you are',
    time: '2 hours ago',
    read: false,
    query: 'Stranger Things',
    media_type: 'tv',
  },
  {
    id: 2,
    type: 'recommendation',
    title: 'Recommended for you',
    message: 'Because you watch thrillers, try Dark',
    time: '1 day ago',
    read: false,
    query: 'Dark',
    media_type: 'tv',
  },
  {
    id: 3,
    type: 'reminder',
    title: 'Continue watching',
    message: 'Pick up The Crown where you left off',
    time: '2 days ago',
    read: true,
    query: 'The Crown',
    media_type: 'tv',
  },
  {
    id: 4,
    type: 'wishlist',
    title: 'From your list',
    message: 'Money Heist is available to watch',
    time: '3 days ago',
    read: true,
    query: 'Money Heist',
    media_type: 'tv',
  },
  {
    id: 5,
    type: 'new_release',
    title: 'New movie added',
    message: 'Red Notice was just added to the catalog',
    time: '1 week ago',
    read: true,
    query: 'Red Notice',
    media_type: 'movie',
  },
];

const defaultState = {
  signedIn: true,
  theme: 'dark',
  language: 'English',
  audioDescription: false,
  account: {
    name: 'Alex Rivera',
    email: 'alex.rivera@email.com',
    plan: 'Premium',
    memberSince: '2024',
    password: 'demo1234',
  },
  profiles: [
    { id: 'p1', name: 'Alex', color: '#8B5CF6', isKids: false },
    { id: 'p2', name: 'Kids', color: '#22C55E', isKids: true },
    { id: 'p3', name: 'Jordan', color: '#3B82F6', isKids: false },
  ],
  activeProfileId: 'p1',
  lists: {},
  history: {},
  downloads: {},
  ratings: {},
  reactions: {},
  notificationPrefs: {
    new_release: true,
    recommendation: true,
    reminder: true,
    wishlist: true,
  },
  notifications: defaultNotifications,
  cookies: { essential: true, performance: true, advertising: false },
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const saved = JSON.parse(raw);
    return {
      ...defaultState,
      ...saved,
      account: { ...defaultState.account, ...(saved.account || {}) },
      notificationPrefs: { ...defaultState.notificationPrefs, ...(saved.notificationPrefs || {}) },
      cookies: { ...defaultState.cookies, ...(saved.cookies || {}), essential: true },
      profiles: saved.profiles?.length ? saved.profiles : defaultState.profiles,
      notifications: Array.isArray(saved.notifications) ? saved.notifications : defaultNotifications,
      lists: saved.lists || {},
      history: saved.history || {},
      downloads: saved.downloads || {},
      ratings: saved.ratings || {},
      reactions: saved.reactions || {},
    };
  } catch (error) {
    return defaultState;
  }
}

function sameTitle(entry, item) {
  return entry.id === item.id && entry.media_type === item.media_type;
}

const PROFILE_COLORS = ['#8B5CF6', '#3B82F6', '#22C55E', '#F59E0B', '#EC4899', '#EF4444'];

export function AppProvider({ children }) {
  const [state, setState] = useState(loadState);
  const [toasts, setToasts] = useState([]);
  const [panel, setPanel] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [player, setPlayer] = useState({ movie: null, open: false, autoPlay: false });

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    document.documentElement.lang = languageCode(state.language);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const toast = (message) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((current) => [...current, { id, message }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, 3200);
  };

  const dismissToast = (id) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  };

  const profileId = state.activeProfileId;
  const myList = state.lists[profileId] || [];
  const history = state.history[profileId] || [];
  const downloads = state.downloads[profileId] || [];
  const activeProfile = state.profiles.find((profile) => profile.id === profileId) || state.profiles[0];

  const updateBucket = (bucket, item, forceAdd = false) => {
    const compact = compactTitle(item);
    if (!compact) return false;
    const list = state[bucket][state.activeProfileId] || [];
    const exists = list.some((entry) => sameTitle(entry, compact));
    setState((current) => {
      const latest = current[bucket][current.activeProfileId] || [];
      const already = latest.some((entry) => sameTitle(entry, compact));
      let next;
      if (forceAdd) {
        next = [compact, ...latest.filter((entry) => !sameTitle(entry, compact))].slice(0, 20);
      } else if (already) {
        next = latest.filter((entry) => !sameTitle(entry, compact));
      } else {
        next = [compact, ...latest];
      }
      return {
        ...current,
        [bucket]: { ...current[bucket], [current.activeProfileId]: next },
      };
    });
    return forceAdd ? true : !exists;
  };

  const toggleMyList = (movie) => updateBucket('lists', movie);
  const addToHistory = (movie) => updateBucket('history', movie, true);
  const toggleDownload = (movie) => updateBucket('downloads', movie);

  const isInList = (movie) => {
    if (!movie?.id) return false;
    const type = mediaTypeOf(movie);
    return myList.some((entry) => entry.id === movie.id && entry.media_type === type);
  };

  const isDownloaded = (movie) => {
    if (!movie?.id) return false;
    const type = mediaTypeOf(movie);
    return downloads.some((entry) => entry.id === movie.id && entry.media_type === type);
  };

  const openMovie = (movie, { autoPlay = false } = {}) => {
    if (!movie) return;
    setPanel(null);
    setPlayer({ movie, open: true, autoPlay });
    if (autoPlay) addToHistory(movie);
  };

  const closeMovie = () => {
    setPlayer({ movie: null, open: false, autoPlay: false });
  };

  const updateAccount = (fields) => {
    setState((current) => ({ ...current, account: { ...current.account, ...fields } }));
  };

  const signIn = (email, password) => {
    const emailOk = email.trim().toLowerCase() === state.account.email.trim().toLowerCase();
    const passwordOk = password === state.account.password;
    if (!emailOk || !passwordOk) return false;
    setState((current) => ({ ...current, signedIn: true }));
    return true;
  };

  const signOut = () => {
    setSearchQuery('');
    setPanel(null);
    closeMovie();
    setState((current) => ({ ...current, signedIn: false }));
  };

  // Marks the session as signed-in after a successful SERVER-side login
  // (used by the real auth flow; bypasses the local demo check).
  const markSignedIn = (user) => {
    setState((current) => ({
      ...current,
      signedIn: true,
      account: user
        ? { ...current.account, name: user.name, email: user.email }
        : current.account,
    }));
  };

  const switchProfile = (id) => {
    setState((current) => ({ ...current, activeProfileId: id }));
  };

  const addProfile = (name) => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    if (state.profiles.length >= 5) return false;
    const id = `p${Date.now()}`;
    const profile = {
      id,
      name: trimmed,
      color: PROFILE_COLORS[state.profiles.length % PROFILE_COLORS.length],
      isKids: /kid/i.test(trimmed),
    };
    setState((current) => ({
      ...current,
      profiles: [...current.profiles, profile],
      activeProfileId: id,
    }));
    return true;
  };

  const removeProfile = (id) => {
    if (state.profiles.length <= 1 || id === state.activeProfileId) return false;
    setState((current) => ({
      ...current,
      profiles: current.profiles.filter((profile) => profile.id !== id),
    }));
    return true;
  };

  const setTheme = (theme) => setState((current) => ({ ...current, theme }));
  const setLanguage = (language) => setState((current) => ({ ...current, language }));
  const setAudioDescription = (audioDescription) => setState((current) => ({ ...current, audioDescription }));

  const setNotificationPref = (key, value) => {
    setState((current) => ({
      ...current,
      notificationPrefs: { ...current.notificationPrefs, [key]: value },
    }));
  };

  const setCookiePref = (key, value) => {
    if (key === 'essential') return;
    setState((current) => ({
      ...current,
      cookies: { ...current.cookies, [key]: value },
    }));
  };

  const markNotificationRead = (id) => {
    setState((current) => ({
      ...current,
      notifications: current.notifications.map((item) =>
        item.id === id ? { ...item, read: true } : item
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((current) => ({
      ...current,
      notifications: current.notifications.map((item) => ({ ...item, read: true })),
    }));
  };

  const dismissNotification = (id) => {
    setState((current) => ({
      ...current,
      notifications: current.notifications.filter((item) => item.id !== id),
    }));
  };

  const setRating = (movie, rating) => {
    const item = compactTitle(movie);
    if (!item) return;
    const key = `${item.media_type}-${item.id}`;
    setState((current) => ({
      ...current,
      ratings: { ...current.ratings, [key]: rating },
    }));
  };

  const setReaction = (movie, reaction) => {
    const item = compactTitle(movie);
    if (!item) return;
    const key = `${item.media_type}-${item.id}`;
    setState((current) => ({
      ...current,
      reactions: { ...current.reactions, [key]: current.reactions[key] === reaction ? null : reaction },
    }));
  };

  const clearHistory = () => {
    setState((current) => ({
      ...current,
      history: { ...current.history, [current.activeProfileId]: [] },
    }));
  };

  const removeFromList = (movie) => {
    if (isInList(movie)) toggleMyList(movie);
  };

  const value = {
    ...state,
    myList,
    history,
    downloads,
    activeProfile,
    toasts,
    panel,
    searchQuery,
    player,
    toast,
    dismissToast,
    setPanel,
    setSearchQuery,
    toggleMyList,
    addToHistory,
    toggleDownload,
    isInList,
    isDownloaded,
    openMovie,
    closeMovie,
    updateAccount,
    signIn,
    markSignedIn,
    signOut,
    switchProfile,
    addProfile,
    removeProfile,
    setTheme,
    setLanguage,
    setAudioDescription,
    setNotificationPref,
    setCookiePref,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
    setRating,
    setReaction,
    clearHistory,
    removeFromList,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
