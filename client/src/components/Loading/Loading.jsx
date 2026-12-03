export default function Loading({ message = 'Loading…' }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', gap: '1rem', padding: '3rem',
    }}>
      <div style={{
        width: '36px', height: '36px',
        border: '2px solid rgba(139,92,246,0.2)',
        borderTopColor: '#8B5CF6',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      {message && <p style={{ color: '#71717A', fontSize: '0.85rem' }}>{message}</p>}
    </div>
  );
}
