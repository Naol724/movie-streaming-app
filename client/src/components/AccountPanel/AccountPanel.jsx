import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { LANGUAGES } from '../../utils/i18n.js';
import { posterUrl, titleOf, yearOf } from '../../utils/tmdb.js';
import './AccountPanel.css';

const TITLES = {
  profiles:      'Manage Profiles',
  mylist:        'My List',
  history:       'Watch History',
  downloads:     'Downloads',
  account:       'Account Settings',
  billing:       'Billing & Plans',
  privacy:       'Privacy & Security',
  notifications: 'Notification Settings',
  language:      'Language & Region',
  help:          'Help Center',
  cookies:       'Cookie Preferences',
  service:       'Service Code',
  audio:         'Audio Description',
};

const PLANS = [
  { id: 'Basic',    price: '$6.99',  detail: '720p · 1 screen' },
  { id: 'Standard',price: '$15.49', detail: '1080p · 2 screens' },
  { id: 'Premium', price: '$22.99', detail: '4K + HDR · 4 screens' },
];

const FAQS = [
  { q: 'How do I search?', a: 'Type at least 2 letters in the search bar. Autocomplete results appear immediately. Press Enter or click "See all results" for the full search page.' },
  { q: 'How do I save a title?', a: 'Use "My List" on the banner or inside any title card. Saved titles appear in My List row on the home page.' },
  { q: 'What does Play do?', a: 'Play opens the official YouTube trailer when available via TMDB. VYORA does not stream full movies.' },
  { q: 'How do profiles work?', a: 'Each profile keeps its own watchlist, history, and downloads. The Kids profile hides the horror row.' },
  { q: 'How do I navigate to a movie page?', a: 'Click any movie card to open the trailer. The More Info button opens the full detail page at /movies/:id with cast, crew, similar titles, and ratings.' },
];

export default function AccountPanel() {
  const app = useApp();
  const { panel, setPanel } = app;

  useEffect(() => {
    if (!panel) return;
    const onKey = (e) => { if (e.key === 'Escape') setPanel(null); };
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
        aria-label={TITLES[panel] || 'Settings'}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="account-panel-header">
          <div className="panel-header-left">
            {/* VYORA mini-logo */}
            <svg width="18" height="18" viewBox="0 0 64 64" fill="none" style={{ flexShrink: 0 }}>
              <path d="M12 20 L24 44 L32 28 L40 44 L52 20" stroke="#8B5CF6" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="32" cy="32" r="3.5" fill="#8B5CF6" opacity="0.6"/>
            </svg>
            <h2>{TITLES[panel] || 'Settings'}</h2>
          </div>
          <button type="button" className="panel-close-btn" onClick={() => setPanel(null)} aria-label="Close">
            <X size={18} />
          </button>
        </header>

        <div className="account-panel-body">
          {panel === 'profiles'       && <ProfilesView />}
          {panel === 'mylist'         && <TitleListView items={app.myList}      empty="Nothing saved yet. Add a title using My List."  mode="list" />}
          {panel === 'history'        && <TitleListView items={app.history}     empty="Titles you watch will appear here."                mode="history" />}
          {panel === 'downloads'      && <TitleListView items={app.downloads}   empty="Downloads are stored only while this session is active." mode="downloads" />}
          {panel === 'account'        && <AccountView />}
          {panel === 'billing'        && <BillingView />}
          {panel === 'privacy'        && <PrivacyView />}
          {panel === 'notifications'  && <NotificationSettings />}
          {panel === 'language'       && <LanguageView />}
          {panel === 'help'           && <HelpView />}
          {panel === 'cookies'        && <CookieView />}
          {panel === 'service'        && <ServiceView />}
          {panel === 'audio'          && <AudioView />}
        </div>
      </section>
    </div>
  );
}

/* ─── Profiles ──────────────────────────────────────────────────────────────── */
function ProfilesView() {
  const { profiles, activeProfile, switchProfile, addProfile, removeProfile, toast, setPanel } = useApp();
  const [name, setName] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    const ok = addProfile(name);
    if (!ok) { toast(profiles.length >= 5 ? 'Maximum 5 profiles' : 'Enter a profile name'); return; }
    setName('');
    toast(`Profile "${name.trim()}" created`);
  };

  return (
    <>
      <div className="profile-grid">
        {profiles.map((p) => (
          <div key={p.id} className={`profile-card${p.id === activeProfile.id ? ' active' : ''}`}>
            <button
              className="profile-switch"
              onClick={() => { switchProfile(p.id); toast(`Watching as ${p.name}`); setPanel(null); }}
            >
              <span className="profile-avatar" style={{ background: p.color }}>{p.name.charAt(0).toUpperCase()}</span>
              <span className="profile-name">{p.name}</span>
              {p.isKids && <span className="profile-kids-badge">Kids</span>}
            </button>
            {profiles.length > 1 && p.id !== activeProfile.id && (
              <button className="profile-remove-btn" onClick={() => { removeProfile(p.id); toast(`${p.name} removed`); }}>
                Remove
              </button>
            )}
          </div>
        ))}
      </div>
      <form className="add-profile-form" onSubmit={handleAdd}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New profile name"
          maxLength={20}
          className="panel-input"
        />
        <button type="submit" className="panel-btn">Add</button>
      </form>
    </>
  );
}

/* ─── Title lists (My List / History / Downloads) ───────────────────────────── */
function TitleListView({ items, empty, mode }) {
  const { openMovie, removeFromList, toggleDownload, clearHistory, toast } = useApp();
  if (items.length === 0) return <p className="panel-empty">{empty}</p>;
  return (
    <>
      {mode === 'history' && (
        <button className="panel-text-btn" onClick={() => { clearHistory(); toast('Watch history cleared'); }}>
          Clear history
        </button>
      )}
      <div className="panel-title-list">
        {items.map((m) => (
          <article key={`${m.media_type}-${m.id}`} className="panel-title-row">
            {posterUrl(m.poster_path, 'w185')
              ? <img src={posterUrl(m.poster_path, 'w185')} alt="" className="panel-poster" />
              : <div className="panel-poster-placeholder">{titleOf(m).charAt(0)}</div>}
            <div className="panel-title-info">
              <strong>{titleOf(m)}</strong>
              <span>{[yearOf(m), m.media_type === 'tv' ? 'TV Series' : 'Movie'].filter(Boolean).join(' · ')}</span>
            </div>
            <div className="panel-title-actions">
              <button onClick={() => openMovie(m, { autoPlay: true })} className="panel-btn panel-btn-sm">Play</button>
              {mode === 'list' && (
                <button onClick={() => { removeFromList(m); toast(`Removed "${titleOf(m)}"`); }} className="panel-btn-ghost">Remove</button>
              )}
              {mode === 'downloads' && (
                <button onClick={() => { toggleDownload(m); toast(`Removed from downloads`); }} className="panel-btn-ghost">Remove</button>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

/* ─── Account ───────────────────────────────────────────────────────────────── */
function AccountView() {
  const { account, activeProfile, updateAccount, toast } = useApp();
  const [name,  setName]  = useState(account.name);
  const [email, setEmail] = useState(account.email);

  const save = (e) => {
    e.preventDefault();
    if (!email.includes('@')) { toast('Enter a valid email'); return; }
    updateAccount({ name: name.trim() || account.name, email: email.trim() });
    toast('Account updated');
  };

  return (
    <form className="panel-stack-form" onSubmit={save}>
      <p className="panel-note">
        Watching as <strong>{activeProfile.name}</strong> · Member since {account.memberSince}
      </p>
      <label className="panel-label" htmlFor="p-name">Name</label>
      <input id="p-name" className="panel-input" value={name} onChange={(e) => setName(e.target.value)} />
      <label className="panel-label" htmlFor="p-email">Email</label>
      <input id="p-email" className="panel-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button type="submit" className="panel-btn">Save Changes</button>
    </form>
  );
}

/* ─── Billing ───────────────────────────────────────────────────────────────── */
function BillingView() {
  const { account, updateAccount, toast } = useApp();
  return (
    <>
      <p className="panel-note">Current plan: <strong>{account.plan}</strong>. Selecting a new plan is for demo only — no payment is charged.</p>
      <div className="plan-grid">
        {PLANS.map((plan) => (
          <button
            key={plan.id}
            className={`plan-card${account.plan === plan.id ? ' active' : ''}`}
            onClick={() => { updateAccount({ plan: plan.id }); toast(`${plan.id} plan selected`); }}
          >
            <strong>{plan.id}</strong>
            <span>{plan.price}/mo</span>
            <small>{plan.detail}</small>
          </button>
        ))}
      </div>
    </>
  );
}

/* ─── Privacy ───────────────────────────────────────────────────────────────── */
function PrivacyView() {
  const { account, myList, history, downloads, updateAccount, toast } = useApp();
  const [cur,  setCur]  = useState('');
  const [next, setNext] = useState('');

  const changePassword = (e) => {
    e.preventDefault();
    if (cur !== account.password) { toast('Current password is incorrect'); return; }
    if (next.length < 8) { toast('Password must be at least 8 characters'); return; }
    updateAccount({ password: next });
    setCur(''); setNext('');
    toast('Password updated');
  };

  const downloadData = () => {
    const payload = { name: account.name, email: account.email, plan: account.plan, myList, history, downloads };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement('a'), { href: url, download: 'vyora-data.json' });
    a.click();
    URL.revokeObjectURL(url);
    toast('Your data is downloading');
  };

  return (
    <>
      <form className="panel-stack-form" onSubmit={changePassword}>
        <label className="panel-label" htmlFor="p-cur">Current password</label>
        <input id="p-cur"  className="panel-input" type="password" value={cur}  onChange={(e) => setCur(e.target.value)} />
        <label className="panel-label" htmlFor="p-new">New password</label>
        <input id="p-new"  className="panel-input" type="password" value={next} onChange={(e) => setNext(e.target.value)} />
        <button type="submit" className="panel-btn">Update Password</button>
      </form>
      <button className="panel-btn-secondary" onClick={downloadData}>Download my data</button>
    </>
  );
}

/* ─── Notifications ─────────────────────────────────────────────────────────── */
function NotificationSettings() {
  const { notificationPrefs, setNotificationPref } = useApp();
  const options = [
    ['new_release',    'New releases'],
    ['recommendation', 'Recommendations'],
    ['reminder',       'Continue watching reminders'],
    ['wishlist',       'My List updates'],
  ];
  return (
    <div className="panel-toggle-list">
      {options.map(([key, label]) => (
        <label key={key} className="panel-toggle-row">
          <span>{label}</span>
          <input
            type="checkbox"
            checked={!!notificationPrefs[key]}
            onChange={(e) => setNotificationPref(key, e.target.checked)}
          />
        </label>
      ))}
    </div>
  );
}

/* ─── Language ──────────────────────────────────────────────────────────────── */
function LanguageView() {
  const { language, setLanguage, toast } = useApp();
  return (
    <div className="panel-choice-list">
      {LANGUAGES.map((l) => (
        <button
          key={l}
          className={`panel-choice-btn${language === l ? ' active' : ''}`}
          onClick={() => { setLanguage(l); toast(`Language set to ${l}`); }}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

/* ─── Help ──────────────────────────────────────────────────────────────────── */
function HelpView() {
  const [open, setOpen] = useState(0);
  return (
    <div className="panel-faq-list">
      {FAQS.map((item, i) => (
        <div key={item.q} className={`panel-faq-item${open === i ? ' open' : ''}`}>
          <button className="panel-faq-trigger" onClick={() => setOpen(open === i ? -1 : i)}>
            {item.q}
            <span className="faq-chevron">{open === i ? '−' : '+'}</span>
          </button>
          {open === i && <p className="panel-faq-answer">{item.a}</p>}
        </div>
      ))}
    </div>
  );
}

/* ─── Cookies ───────────────────────────────────────────────────────────────── */
function CookieView() {
  const { cookies, setCookiePref, toast } = useApp();
  return (
    <>
      <p className="panel-note">Essential cookies keep your profile, list, and settings working. They cannot be disabled.</p>
      <div className="panel-toggle-list">
        {[['essential', 'Essential (required)', true], ['performance', 'Performance analytics', false], ['advertising', 'Advertising', false]].map(([key, label, locked]) => (
          <label key={key} className="panel-toggle-row">
            <span>{label}</span>
            <input
              type="checkbox"
              checked={locked ? true : cookies[key]}
              disabled={locked}
              onChange={(e) => setCookiePref(key, e.target.checked)}
            />
          </label>
        ))}
      </div>
      <button className="panel-btn-secondary" onClick={() => toast('Cookie preferences saved')}>
        Save Preferences
      </button>
    </>
  );
}

/* ─── Service Code ──────────────────────────────────────────────────────────── */
function ServiceView() {
  const { toast } = useApp();
  const code = 'VY-DEMO-724190';
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); toast('Service code copied'); }
    catch { toast(code); }
  };
  return (
    <div className="panel-service-box">
      <p className="panel-note">Give this code to VYORA support if asked.</p>
      <strong className="service-code">{code}</strong>
      <button className="panel-btn" onClick={copy}>Copy Code</button>
    </div>
  );
}

/* ─── Audio Description ─────────────────────────────────────────────────────── */
function AudioView() {
  const { audioDescription, setAudioDescription, toast } = useApp();
  return (
    <>
      <p className="panel-note">When enabled, Play reminds you that audio description is on before opening the trailer.</p>
      <div className="panel-toggle-list">
        <label className="panel-toggle-row">
          <span>Audio Description</span>
          <input
            type="checkbox"
            checked={audioDescription}
            onChange={(e) => { setAudioDescription(e.target.checked); toast(e.target.checked ? 'Audio description on' : 'Audio description off'); }}
          />
        </label>
      </div>
    </>
  );
}
