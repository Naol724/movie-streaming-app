import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh',
      background: '#101014',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      textAlign: 'center',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background glow */}
      <div style={{
        position: 'absolute',
        top: '50%', left: '50%',
        transform: 'translate(-50%,-50%)',
        width: '400px', height: '300px',
        background: 'rgba(139,92,246,0.06)',
        borderRadius: '50%',
        filter: 'blur(60px)',
        pointerEvents: 'none',
      }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: '480px', animation: 'fadeUp 0.4s ease' }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '2rem' }}>
          <svg width="32" height="32" viewBox="0 0 64 64" fill="none">
            <path d="M12 20 L24 44 L32 28 L40 44 L52 20" stroke="#8B5CF6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="32" cy="32" r="3.5" fill="#8B5CF6" opacity="0.6"/>
          </svg>
          <span style={{ fontFamily: 'Lexend, sans-serif', fontWeight: 800, fontSize: '1.75rem', background: 'linear-gradient(135deg,#8B5CF6,#A78BFA)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            VYORA
          </span>
        </div>

        {/* 404 */}
        <p style={{ fontFamily: 'Lexend, sans-serif', fontWeight: 800, fontSize: '7rem', lineHeight: 1, color: 'rgba(139,92,246,0.15)', margin: '0 0 1rem', userSelect: 'none' }}>
          404
        </p>
        <h1 style={{ fontFamily: 'Lexend, sans-serif', fontSize: '1.5rem', fontWeight: 600, color: '#F5F5F7', marginBottom: '0.75rem' }}>
          Page not found
        </h1>
        <p style={{ color: '#A1A1AA', lineHeight: 1.65, marginBottom: '2rem' }}>
          The page you're looking for doesn't exist or has been moved.
        </p>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/')}
            style={{ padding: '10px 24px', background: 'linear-gradient(135deg,#8B5CF6,#6D28D9)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', fontFamily: 'inherit' }}
          >
            Back to Home
          </button>
          <button
            onClick={() => navigate('/search')}
            style={{ padding: '10px 24px', background: '#191922', color: '#F5F5F7', border: '1px solid #2A2A38', borderRadius: '8px', fontWeight: 500, fontSize: '0.9rem', cursor: 'pointer', fontFamily: 'inherit' }}
          >
            Search Titles
          </button>
        </div>
      </div>
    </div>
  );
}
