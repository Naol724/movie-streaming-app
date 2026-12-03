import { Link } from 'react-router-dom';
import { Github, Twitter, Instagram, Youtube } from 'lucide-react';

const FOOTER_LINKS = [
  {
    heading: 'Discover',
    links: [
      { label: 'Trending',          to: '/search?cat=trending' },
      { label: 'Top Rated',         to: '/search?cat=top-rated' },
      { label: 'Upcoming',          to: '/search?cat=upcoming' },
      { label: 'TV Shows',          to: '/search?cat=tv' },
    ],
  },
  {
    heading: 'Account',
    links: [
      { label: 'Sign In',           to: '/' },
      { label: 'Profile',           to: '/profile' },
      { label: 'My List',           to: '/profile' },
      { label: 'Admin',             to: '/admin' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About VYORA',       href: '#' },
      { label: 'Press',             href: '#' },
      { label: 'Careers',           href: '#' },
      { label: 'Contact',           href: '#' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Privacy Policy',    to: '/privacy' },
      { label: 'Terms of Service',  to: '/terms' },
      { label: 'Cookie Policy',     to: '/privacy' },
      { label: 'DMCA',              href: '#' },
    ],
  },
];

const SOCIAL = [
  { label: 'GitHub',    href: '#', Icon: Github },
  { label: 'Twitter',   href: '#', Icon: Twitter },
  { label: 'Instagram', href: '#', Icon: Instagram },
  { label: 'YouTube',   href: '#', Icon: Youtube },
];

/* Responsive CSS — scoped with unique class names so no globals bleed */
const CSS = `
  .vy-footer {
    background: #191922;
    border-top: 1px solid #2A2A38;
    margin-top: 4rem;
  }
  .vy-footer__inner {
    max-width: 1536px;
    margin: 0 auto;
    padding: 2.25rem 1.25rem 1.5rem;
  }

  /* ── Brand row ── */
  .vy-footer__brand {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid #2A2A38;
    margin-bottom: 1.5rem;
  }
  .vy-footer__brand-left {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  .vy-footer__logo {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    text-decoration: none;
    width: fit-content;
  }
  .vy-footer__wordmark {
    font-family: 'Lexend', sans-serif;
    font-weight: 800;
    font-size: 1.25rem;
    letter-spacing: -0.02em;
    background: linear-gradient(135deg, #8B5CF6, #A78BFA);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  .vy-footer__tagline {
    font-size: 0.78rem;
    color: #71717A;
    line-height: 1.4;
    margin: 0;
  }
  .vy-footer__social {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .vy-footer__social-link {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #71717A;
    text-decoration: none;
    background: #22222E;
    border: 1px solid #2A2A38;
    transition: color 0.15s, border-color 0.15s, background 0.15s;
  }
  .vy-footer__social-link:hover {
    color: #8B5CF6;
    border-color: rgba(139,92,246,0.4);
    background: rgba(139,92,246,0.1);
  }

  /* ── Link grid: 2 cols on mobile, 4 on sm+ ── */
  .vy-footer__links {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem 1rem;
    margin-bottom: 1.75rem;
  }
  .vy-footer__col-heading {
    font-size: 0.65rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #71717A;
    margin: 0 0 0.6rem;
  }
  .vy-footer__col-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }
  .vy-footer__link {
    font-size: 0.82rem;
    color: #A1A1AA;
    text-decoration: none;
    line-height: 1.4;
    transition: color 0.15s;
    display: inline-block;
  }
  .vy-footer__link:hover { color: #F5F5F7; }

  /* ── Bottom bar ── */
  .vy-footer__bottom {
    border-top: 1px solid #2A2A38;
    padding-top: 1.1rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.4rem;
    text-align: center;
  }
  .vy-footer__copy,
  .vy-footer__attr {
    font-size: 0.72rem;
    color: #71717A;
    margin: 0;
  }
  .vy-footer__attr a {
    color: #A1A1AA;
    text-decoration: none;
    transition: color 0.15s;
  }
  .vy-footer__attr a:hover { color: #8B5CF6; }

  /* ── Tablet and above ── */
  @media (min-width: 580px) {
    .vy-footer__brand {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
    .vy-footer__links {
      grid-template-columns: repeat(4, 1fr);
    }
    .vy-footer__bottom {
      flex-direction: row;
      justify-content: space-between;
      text-align: left;
    }
  }
`;

export default function Footer() {
  return (
    <footer className="vy-footer">
      <style>{CSS}</style>
      <div className="vy-footer__inner">

        {/* ── Brand + social ─────────────────────────── */}
        <div className="vy-footer__brand">
          <div className="vy-footer__brand-left">
            <Link to="/" className="vy-footer__logo" aria-label="VYORA home">
              <svg width="21" height="21" viewBox="0 0 64 64" fill="none">
                <path d="M12 20 L24 44 L32 28 L40 44 L52 20"
                  stroke="#8B5CF6" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="32" cy="32" r="3.5" fill="#8B5CF6" opacity="0.6"/>
              </svg>
              <span className="vy-footer__wordmark">VYORA</span>
            </Link>
            <p className="vy-footer__tagline">Discover. Explore. Experience.</p>
          </div>

          <div className="vy-footer__social">
            {SOCIAL.map(({ label, href, Icon }) => (
              <a key={label} href={href} className="vy-footer__social-link" aria-label={label}>
                <Icon size={14} />
              </a>
            ))}
          </div>
        </div>

        {/* ── Link columns: 2-col mobile → 4-col tablet ── */}
        <div className="vy-footer__links">
          {FOOTER_LINKS.map(({ heading, links }) => (
            <div key={heading}>
              <p className="vy-footer__col-heading">{heading}</p>
              <ul className="vy-footer__col-list">
                {links.map(({ label, to, href }) => (
                  <li key={label}>
                    {to
                      ? <Link to={to} className="vy-footer__link">{label}</Link>
                      : <a href={href} className="vy-footer__link">{label}</a>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ── Bottom bar ─────────────────────────────── */}
        <div className="vy-footer__bottom">
          <p className="vy-footer__copy">
            © {new Date().getFullYear()} VYORA. All rights reserved.
          </p>
          <p className="vy-footer__attr">
            Movie data by{' '}
            <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">TMDB</a>
            {' '}— not affiliated with TMDB.
          </p>
        </div>

      </div>
    </footer>
  );
}
