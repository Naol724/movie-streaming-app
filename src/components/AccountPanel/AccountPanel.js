import React, { useEffect, useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import { useApp } from '../../context/AppContext';
import { LANGUAGES } from '../../utils/i18n';
import { posterUrl, titleOf, yearOf } from '../../utils/tmdb';
import './AccountPanel.css';

const TITLES = {
  profiles: 'Manage Profiles',
  mylist: 'My List',
  history: 'Watch History',
  downloads: 'Downloads',
  account: 'Account',
  billing: 'Billing & Payments',
  privacy: 'Privacy & Security',
  notifications: 'Notification Settings',
  language: 'Language & Region',
  help: 'Help Center',
  cookies: 'Cookie Preferences',
  service: 'Service Code',
  audio: 'Audio Description',
};

const PLANS = [
  { id: 'Basic', price: '$6.99', detail: '720p · 1 screen' },
  { id: 'Standard', price: '$15.49', detail: '1080p · 2 screens' },
  { id: 'Premium', price: '$22.99', detail: '4K + HDR · 4 screens' },
];

const FAQS = [
  {
    q: 'How do I search?',
    a: 'Type at least two letters in the search box. Matching movies and shows appear immediately. Press Enter to open the full results page, or choose a title to open it.',
  },
  {
    q: 'How do I save a title?',
    a: 'Use My List on the banner or inside a title. Saved titles stay on this device for the profile you are using, and they show in the My List row.',
  },
  {
    q: 'What does Play do?',
    a: 'Play opens the official YouTube trailer when The Movie Database has one. This clone does not stream full movies.',
  },
  {
    q: 'How do profiles work?',
    a: 'Each profile keeps its own list, watch history, and downloads. The Kids profile hides the horror row.',
  },
  {
    q: 'Do footer links leave the app?',
    a: 'Help, jobs, legal, gift cards, and social icons open the public Netflix pages in a new tab. Account, cookies, audio description, and service code open here.',
  },
];

const AccountPanel = () => {
  const app = useApp();
  const { panel, setPanel } = app;

  useEffect(() => {
    if (!panel) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setPanel(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [panel, setPanel]);

  if (!panel) return null;

  return (
    <div className="account-overlay" onClick={() => setPanel(null)}>
      <section
        className="account-panel"
        role="dialog"
        aria-modal="true"
        aria-label={TITLES[panel] || 'Account'}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="account-panel-header">
          <h2>{TITLES[panel] || 'Account'}</h2>
          <button type="button" onClick={() => setPanel(null)} aria-label="Close">
            <CloseIcon />
          </button>
        </header>
        <div className="account-panel-body">
          {panel === 'profiles' && <ProfilesView />}
          {panel === 'mylist' && <TitleListView items={app.myList} empty="Nothing saved yet. Add a title with My List." mode="list" />}
          {panel === 'history' && <TitleListView items={app.history} empty="Titles you play will show up here." mode="history" />}
          {panel === 'downloads' && <TitleListView items={app.downloads} empty="Download a title from its details page. This list remembers the titles; full video files are not stored in the browser." mode="downloads" />}
          {panel === 'account' && <AccountView />}
          {panel === 'billing' && <BillingView />}
          {panel === 'privacy' && <PrivacyView />}
          {panel === 'notifications' && <NotificationSettings />}
          {panel === 'language' && <LanguageView />}
          {panel === 'help' && <HelpView />}
          {panel === 'cookies' && <CookieView />}
          {panel === 'service' && <ServiceView />}
          {panel === 'audio' && <AudioView />}
        </div>
      </section>
    </div>
  );
};

function ProfilesView() {
  const { profiles, activeProfile, switchProfile, addProfile, removeProfile, toast, setPanel } = useApp();
  const [name, setName] = useState('');

  const handleAdd = (event) => {
    event.preventDefault();
    const ok = addProfile(name);
    if (!ok) {
      toast(profiles.length >= 5 ? 'You can keep up to 5 profiles' : 'Enter a profile name');
      return;
    }
    setName('');
    toast(`Profile ${name.trim()} is ready`);
  };

  return (
    <>
      <div className="profile-grid">
        {profiles.map((profile) => (
          <div key={profile.id} className={`profile-card ${profile.id === activeProfile.id ? 'active' : ''}`}>
            <button
              type="button"
              className="profile-switch"
              onClick={() => {
                switchProfile(profile.id);
                toast(`Watching as ${profile.name}`);
                setPanel(null);
              }}
            >
              <span className="profile-avatar" style={{ background: profile.color }}>
                {profile.name.charAt(0).toUpperCase()}
              </span>
              <span>{profile.name}</span>
              {profile.isKids && <small>Kids</small>}
            </button>
            {profiles.length > 1 && profile.id !== activeProfile.id && (
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  removeProfile(profile.id);
                  toast(`${profile.name} removed`);
                }}
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>
      <form className="inline-form" onSubmit={handleAdd}>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="New profile name"
          maxLength={20}
        />
        <button type="submit">Add profile</button>
      </form>
    </>
  );
}

function TitleListView({ items, empty, mode }) {
  const { openMovie, removeFromList, toggleDownload, clearHistory, toast } = useApp();

  if (items.length === 0) {
    return <p className="panel-empty">{empty}</p>;
  }

  return (
    <>
      {mode === 'history' && (
        <button
          type="button"
          className="text-button"
          onClick={() => {
            clearHistory();
            toast('Watch history cleared');
          }}
        >
          Clear history
        </button>
      )}
      <div className="title-list">
        {items.map((movie) => (
          <article key={`${movie.media_type}-${movie.id}`} className="title-row-item">
            {posterUrl(movie.poster_path, 'w185') ? (
              <img src={posterUrl(movie.poster_path, 'w185')} alt="" />
            ) : (
              <div className="title-fallback">{titleOf(movie).charAt(0)}</div>
            )}
            <div>
              <strong>{titleOf(movie)}</strong>
              <span>{[yearOf(movie), movie.media_type === 'tv' ? 'Series' : 'Movie'].filter(Boolean).join(' · ')}</span>
            </div>
            <div className="title-actions">
              <button type="button" onClick={() => openMovie(movie, { autoPlay: true })}>Play</button>
              {mode === 'list' && (
                <button
                  type="button"
                  onClick={() => {
                    removeFromList(movie);
                    toast(`Removed ${titleOf(movie)}`);
                  }}
                >
                  Remove
                </button>
              )}
              {mode === 'downloads' && (
                <button
                  type="button"
                  onClick={() => {
                    toggleDownload(movie);
                    toast(`Removed ${titleOf(movie)} from downloads`);
                  }}
                >
                  Remove
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function AccountView() {
  const { account, activeProfile, updateAccount, toast } = useApp();
  const [name, setName] = useState(account.name);
  const [email, setEmail] = useState(account.email);

  const save = (event) => {
    event.preventDefault();
    if (!email.includes('@')) {
      toast('Enter a valid email');
      return;
    }
    updateAccount({ name: name.trim() || account.name, email: email.trim() });
    toast('Account saved on this device');
  };

  return (
    <form className="stack-form" onSubmit={save}>
      <p className="panel-note">Watching as {activeProfile.name}. Member since {account.memberSince}.</p>
      <label htmlFor="account-name">Name</label>
      <input id="account-name" value={name} onChange={(event) => setName(event.target.value)} />
      <label htmlFor="account-email">Email</label>
      <input id="account-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
      <button type="submit">Save</button>
    </form>
  );
}

function BillingView() {
  const { account, updateAccount, toast } = useApp();

  return (
    <>
      <p className="panel-note">
        Current plan: {account.plan}. Card on file: Visa ending 4242. Choosing a plan only updates this demo. No payment is charged.
      </p>
      <div className="plan-grid">
        {PLANS.map((plan) => (
          <button
            key={plan.id}
            type="button"
            className={`plan-card ${account.plan === plan.id ? 'active' : ''}`}
            onClick={() => {
              updateAccount({ plan: plan.id });
              toast(`${plan.id} plan selected`);
            }}
          >
            <strong>{plan.id}</strong>
            <span>{plan.price}/month</span>
            <small>{plan.detail}</small>
          </button>
        ))}
      </div>
    </>
  );
}

function PrivacyView() {
  const { account, myList, history, downloads, updateAccount, toast } = useApp();
  const [currentPassword, setCurrentPassword] = useState('');
  const [nextPassword, setNextPassword] = useState('');

  const changePassword = (event) => {
    event.preventDefault();
    if (currentPassword !== account.password) {
      toast('Current password is incorrect');
      return;
    }
    if (nextPassword.length < 4) {
      toast('Use at least 4 characters');
      return;
    }
    updateAccount({ password: nextPassword });
    setCurrentPassword('');
    setNextPassword('');
    toast('Password updated on this device');
  };

  const downloadData = () => {
    const payload = {
      name: account.name,
      email: account.email,
      plan: account.plan,
      myList,
      history,
      downloads,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'netflix-clone-data.json';
    link.click();
    URL.revokeObjectURL(url);
    toast('Your data file is downloading');
  };

  return (
    <>
      <form className="stack-form" onSubmit={changePassword}>
        <label htmlFor="current-password">Current password</label>
        <input id="current-password" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
        <label htmlFor="next-password">New password</label>
        <input id="next-password" type="password" value={nextPassword} onChange={(event) => setNextPassword(event.target.value)} />
        <button type="submit">Update password</button>
      </form>
      <button type="button" className="secondary-action" onClick={downloadData}>
        Download my data
      </button>
    </>
  );
}

function NotificationSettings() {
  const { notificationPrefs, setNotificationPref } = useApp();
  const options = [
    ['new_release', 'New releases'],
    ['recommendation', 'Recommendations'],
    ['reminder', 'Continue watching reminders'],
    ['wishlist', 'My List updates'],
  ];

  return (
    <div className="toggle-list">
      {options.map(([key, label]) => (
        <label key={key} className="toggle-row">
          <span>{label}</span>
          <input
            type="checkbox"
            checked={!!notificationPrefs[key]}
            onChange={(event) => setNotificationPref(key, event.target.checked)}
          />
        </label>
      ))}
    </div>
  );
}

function LanguageView() {
  const { language, setLanguage, toast } = useApp();

  return (
    <div className="choice-list">
      {LANGUAGES.map((item) => (
        <button
          key={item}
          type="button"
          className={language === item ? 'active' : ''}
          onClick={() => {
            setLanguage(item);
            toast(`Language set to ${item}`);
          }}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

function HelpView() {
  const [open, setOpen] = useState(0);

  return (
    <div className="faq-list">
      {FAQS.map((item, index) => (
        <button
          key={item.q}
          type="button"
          className={`faq-item ${open === index ? 'open' : ''}`}
          onClick={() => setOpen(open === index ? -1 : index)}
        >
          <strong>{item.q}</strong>
          {open === index && <span>{item.a}</span>}
        </button>
      ))}
    </div>
  );
}

function CookieView() {
  const { cookies, setCookiePref, toast } = useApp();

  return (
    <>
      <p className="panel-note">Essential cookies stay on so the app can remember your profile, list, and settings on this device.</p>
      <div className="toggle-list">
        <label className="toggle-row">
          <span>Essential</span>
          <input type="checkbox" checked disabled />
        </label>
        <label className="toggle-row">
          <span>Performance</span>
          <input
            type="checkbox"
            checked={cookies.performance}
            onChange={(event) => setCookiePref('performance', event.target.checked)}
          />
        </label>
        <label className="toggle-row">
          <span>Advertising</span>
          <input
            type="checkbox"
            checked={cookies.advertising}
            onChange={(event) => setCookiePref('advertising', event.target.checked)}
          />
        </label>
      </div>
      <button type="button" className="secondary-action" onClick={() => toast('Cookie preferences saved')}>
        Save preferences
      </button>
    </>
  );
}

function ServiceView() {
  const { toast } = useApp();
  const code = 'NF-DEMO-724190';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast('Service code copied');
    } catch (error) {
      toast(code);
    }
  };

  return (
    <div className="service-code-box">
      <p>Give this code to support if you are asked for it.</p>
      <strong>{code}</strong>
      <button type="button" onClick={copy}>Copy code</button>
    </div>
  );
}

function AudioView() {
  const { audioDescription, setAudioDescription, toast } = useApp();

  return (
    <>
      <p className="panel-note">
        When this is on, Play reminds you that audio description is enabled. The trailer itself still comes from YouTube.
      </p>
      <label className="toggle-row">
        <span>Audio description</span>
        <input
          type="checkbox"
          checked={audioDescription}
          onChange={(event) => {
            setAudioDescription(event.target.checked);
            toast(event.target.checked ? 'Audio description on' : 'Audio description off');
          }}
        />
      </label>
    </>
  );
}

export default AccountPanel;
