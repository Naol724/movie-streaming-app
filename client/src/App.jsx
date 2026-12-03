import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';

// Layouts
import RootLayout from './components/layouts/RootLayout.jsx';

// Eagerly loaded (critical path)
import HomePage from './pages/Home/HomePage.jsx';

// Lazy loaded routes (code splitting)
const MovieDetailPage   = lazy(() => import('./pages/MovieDetail/MovieDetailPage.jsx'));
const SearchPage        = lazy(() => import('./pages/Search/SearchPage.jsx'));
const ProfilePage       = lazy(() => import('./pages/Profile/ProfilePage.jsx'));
const AdminPage         = lazy(() => import('./pages/Admin/AdminPage.jsx'));
const NotFoundPage      = lazy(() => import('./pages/NotFound/NotFoundPage.jsx'));
const PrivacyPage       = lazy(() => import('./pages/Legal/PrivacyPage.jsx'));
const TermsPage         = lazy(() => import('./pages/Legal/TermsPage.jsx'));

// Loading fallback for lazy routes
function PageLoader() {
  return (
    <div style={{ minHeight:'100vh', background:'#101014', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:'1rem' }}>
      <div style={{ width:'40px', height:'40px', border:'3px solid rgba(139,92,246,0.2)', borderTopColor:'#8B5CF6', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
      <p style={{ color:'#71717A', fontSize:'0.85rem' }}>Loading…</p>
    </div>
  );
}

// Error boundary (class component — required by React)
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[VYORA] Error boundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight:'100vh', background:'#101014', display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem' }}>
          <div style={{ maxWidth:'440px', textAlign:'center' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', marginBottom:'1.5rem' }}>
              <svg width="28" height="28" viewBox="0 0 64 64" fill="none">
                <path d="M12 20 L24 44 L32 28 L40 44 L52 20" stroke="#8B5CF6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="32" cy="32" r="3.5" fill="#8B5CF6" opacity="0.6"/>
              </svg>
              <span style={{ fontFamily:'Lexend, sans-serif', fontWeight:800, fontSize:'1.5rem', background:'linear-gradient(135deg,#8B5CF6,#A78BFA)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
                VYORA
              </span>
            </div>
            <h1 style={{ fontFamily:'Lexend, sans-serif', fontSize:'1.5rem', fontWeight:600, color:'#F5F5F7', marginBottom:'0.75rem' }}>
              Something went wrong
            </h1>
            <p style={{ color:'#A1A1AA', fontSize:'0.875rem', lineHeight:1.6, marginBottom:'1.5rem' }}>
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <button
              onClick={() => window.location.reload()}
              style={{ padding:'10px 24px', background:'linear-gradient(135deg,#8B5CF6,#6D28D9)', color:'#fff', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:600, fontSize:'0.9rem', fontFamily:'inherit' }}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<RootLayout />}>
              <Route index element={<HomePage />} />
              <Route path="movies/:id"  element={<MovieDetailPage />} />
              <Route path="search"      element={<SearchPage />} />
              <Route path="profile"     element={<ProfilePage />} />
              <Route path="admin"       element={<AdminPage />} />
              <Route path="privacy"     element={<PrivacyPage />} />
              <Route path="terms"       element={<TermsPage />} />
              <Route path="404"         element={<NotFoundPage />} />
              <Route path="*"           element={<Navigate to="/404" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
