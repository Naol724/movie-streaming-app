import { Link } from 'react-router-dom';
import Header from '../../components/Header/Header.jsx';
import Footer from '../../components/Footer/Footer.jsx';

const SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    body: 'By accessing or using VYORA you agree to these Terms of Service. If you do not agree, please discontinue use of the platform. These terms apply to all visitors and registered users.',
  },
  {
    title: '2. What VYORA Provides',
    body: 'VYORA is a movie and TV discovery platform. It provides metadata, official trailers, personal watchlists, ratings, and reviews. VYORA does not stream, host, or distribute full films or episodes. All playback on the platform is limited to official trailers and promotional videos embedded from YouTube.',
  },
  {
    title: '3. Accounts',
    body: 'You are responsible for maintaining the confidentiality of your password and for all activity under your account. You must be at least 13 years old to create an account. We may suspend or deactivate accounts that violate these terms.',
  },
  {
    title: '4. Acceptable Use',
    body: 'You agree not to misuse VYORA: no scraping or automated bulk access, no attempting to breach security controls, no uploading unlawful or infringing content in reviews, and no impersonating other users. Reviews must be your own original writing.',
  },
  {
    title: '5. Reviews & Moderation',
    body: 'Reviews and ratings are user opinions. We may moderate, edit, or remove content that is spam, hate speech, harassment, or otherwise violates these terms. Moderation decisions are recorded for transparency.',
  },
  {
    title: '6. Intellectual Property',
    body: 'All movie and TV artwork, metadata, and videos belong to their respective rights holders. VYORA displays this content via the TMDB API under their terms of use. The VYORA name, logo, and interface design are the property of VYORA.',
  },
  {
    title: '7. Limitation of Liability',
    body: 'VYORA is provided "as is" without warranties of any kind. We are not liable for any damages arising from use of the platform, including inaccuracies in third-party metadata or unavailability of embedded trailers.',
  },
  {
    title: '8. Changes to These Terms',
    body: 'We may update these terms from time to time. Continued use of VYORA after changes are posted constitutes acceptance of the updated terms.',
  },
];

export default function TermsPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#101014', color: '#F5F5F7' }}>
      <Header />
      <div style={{ paddingTop: '72px' }}>
        <div className="page-container" style={{ paddingTop: '3rem', paddingBottom: '4rem', maxWidth: '760px' }}>
          <p style={{ fontSize: '0.75rem', color: '#8B5CF6', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, marginBottom: '0.5rem' }}>
            VYORA Legal
          </p>
          <h1 style={{ fontFamily: 'Lexend, sans-serif', fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            Terms of Service
          </h1>
          <p style={{ color: '#A1A1AA', fontSize: '0.85rem', marginBottom: '2.5rem' }}>
            Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>

          {SECTIONS.map((s) => (
            <section key={s.title} style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontFamily: 'Lexend, sans-serif', fontSize: '1.1rem', fontWeight: 600, color: '#F5F5F7', marginBottom: '0.6rem' }}>
                {s.title}
              </h2>
              <p style={{ color: '#A1A1AA', lineHeight: 1.75, fontSize: '0.9rem' }}>
                {s.body}
              </p>
            </section>
          ))}

          <div style={{ marginTop: '3rem', paddingTop: '1.5rem', borderTop: '1px solid #2A2A38' }}>
            <Link to="/privacy" style={{ color: '#8B5CF6', fontSize: '0.85rem' }}>
              Read our Privacy Policy →
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
