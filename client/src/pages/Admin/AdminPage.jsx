import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Users, Star, List, MessageSquare, Flag, TrendingUp,
  ShieldCheck, CheckCircle, XCircle,
  ArrowLeft, AlertCircle,
} from 'lucide-react';

import { adminApi } from '../../services/api.js';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import Header from '../../components/Header/Header.jsx';
import Footer from '../../components/Footer/Footer.jsx';

/* ────────────────────────────────────────────────────────────────────────────
   Shared styles
   ──────────────────────────────────────────────────────────────────────────── */
const S = {
  page:    { minHeight: '100vh', background: '#101014', color: '#F5F5F7', display: 'flex', flexDirection: 'column' },
  wrap:    { paddingTop: '72px', flex: 1 },
  inner:   { maxWidth: '1200px', margin: '0 auto', padding: '2rem 1.5rem 4rem' },
  card:    { background: '#191922', border: '1px solid #2A2A38', borderRadius: '12px', overflow: 'hidden' },
  th:      { padding: '10px 14px', textAlign: 'left', color: '#71717A', fontWeight: 500, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', background: '#22222E', borderBottom: '1px solid #2A2A38' },
  td:      { padding: '10px 14px', borderBottom: '1px solid rgba(42,42,56,0.5)', fontSize: '0.85rem', color: '#F5F5F7' },
  btnSm:   { display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.72rem', fontWeight: 600, fontFamily: 'inherit', transition: 'all 0.15s' },
  empty:   { padding: '2.5rem', textAlign: 'center', color: '#71717A', fontSize: '0.85rem' },
  spinner: { width: '32px', height: '32px', border: '3px solid rgba(139,92,246,0.2)', borderTopColor: '#8B5CF6', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
};

const TABS = [
  { id: 'overview', label: 'Overview',  Icon: TrendingUp },
  { id: 'users',    label: 'Users',     Icon: Users },
  { id: 'reviews',  label: 'Reviews',   Icon: MessageSquare },
  { id: 'reports',  label: 'Reports',   Icon: Flag },
];

/* ────────────────────────────────────────────────────────────────────────────
   Stat card
   ──────────────────────────────────────────────────────────────────────────── */
function StatCard({ label, value, Icon, color = '#8B5CF6' }) {
  return (
    <div style={{ ...S.card, padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <p style={{ fontSize: '0.72rem', color: '#71717A', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>{label}</p>
        <p style={{ fontFamily: 'Lexend, sans-serif', fontWeight: 700, fontSize: '1.75rem', color: '#F5F5F7', lineHeight: 1 }}>{value?.toLocaleString() ?? '—'}</p>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Overview tab
   ──────────────────────────────────────────────────────────────────────────── */
function OverviewTab() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'analytics'],
    queryFn:  async () => { const { data: res } = await adminApi.analytics(); return res.data; },
    staleTime: 60000,
  });

  if (isLoading) return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
      {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: '100px', borderRadius: '12px' }} />)}
    </div>
  );

  if (error) return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <AlertCircle size={36} color="#EF4444" style={{ margin: '0 auto 0.75rem' }} />
      <p style={{ color: '#EF4444', fontSize: '0.9rem' }}>Could not load analytics.</p>
      <p style={{ color: '#71717A', fontSize: '0.8rem', marginTop: '0.5rem' }}>Make sure the backend is running and MongoDB is connected.</p>
    </div>
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
      <StatCard label="Total Users"     value={data?.totalUsers}     Icon={Users}         color="#8B5CF6" />
      <StatCard label="Active (30d)"    value={data?.activeUsers}    Icon={TrendingUp}    color="#22C55E" />
      <StatCard label="Reviews"         value={data?.totalReviews}   Icon={MessageSquare} color="#3B82F6" />
      <StatCard label="Ratings"         value={data?.totalRatings}   Icon={Star}          color="#F59E0B" />
      <StatCard label="Watchlist Items" value={data?.totalWatchlist} Icon={List}          color="#06B6D4" />
      <StatCard label="Open Reports"    value={data?.openReports}    Icon={Flag}          color="#EF4444" />
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Users tab
   ──────────────────────────────────────────────────────────────────────────── */
function UsersTab() {
  const [page,   setPage]   = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users', page, search],
    queryFn:  async () => { const { data: res } = await adminApi.users({ page, search }); return res; },
    staleTime: 30000,
    keepPreviousData: true,
  });

  const users      = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <input
        type="search" value={search} placeholder="Search users by name or email…"
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        className="input" style={{ maxWidth: '340px', marginBottom: '1rem' }}
      />

      {isLoading ? (
        <div className="skeleton" style={{ height: '200px', borderRadius: '12px' }} />
      ) : (
        <div style={S.card}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>{['Name', 'Email', 'Role', 'Verified', 'Joined'].map((h) => <th key={h} style={S.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan="5" style={S.empty}>No users found</td></tr>
              ) : users.map((u) => (
                <tr key={u.id}>
                  <td style={S.td}><strong>{u.name}</strong></td>
                  <td style={{ ...S.td, color: '#A1A1AA' }}>{u.email}</td>
                  <td style={S.td}>
                    <span style={{
                      display: 'inline-block', padding: '2px 8px', borderRadius: '20px',
                      fontSize: '0.7rem', fontWeight: 700,
                      background: u.role === 'ADMIN' ? 'rgba(139,92,246,0.2)' : '#22222E',
                      color: u.role === 'ADMIN' ? '#A78BFA' : '#71717A',
                    }}>{u.role}</span>
                  </td>
                  <td style={S.td}>
                    {u.isEmailVerified
                      ? <CheckCircle size={16} color="#22C55E" />
                      : <XCircle size={16} color="#2A2A38" />}
                  </td>
                  <td style={{ ...S.td, color: '#A1A1AA' }}>
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '1rem', alignItems: 'center' }}>
          <button disabled={page === 1} onClick={() => setPage(page - 1)} className="btn btn-secondary btn-sm">←</button>
          <span style={{ color: '#A1A1AA', fontSize: '0.85rem' }}>{page} / {pagination.totalPages}</span>
          <button disabled={page >= pagination.totalPages} onClick={() => setPage(page + 1)} className="btn btn-secondary btn-sm">→</button>
        </div>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Reviews tab
   ──────────────────────────────────────────────────────────────────────────── */
function ReviewsTab() {
  const [status, setStatus] = useState('approved');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin', 'reviews', status],
    queryFn:  async () => { const { data: res } = await adminApi.reviews({ status }); return res; },
    staleTime: 15000,
  });

  const moderate = async (id, newStatus) => {
    try { await adminApi.moderateReview(id, newStatus); refetch(); } catch { /* handled below */ }
  };

  const reviews = data?.data || [];

  return (
    <div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '1rem' }}>
        {['approved', 'pending', 'rejected'].map((s) => (
          <button key={s} onClick={() => setStatus(s)}
            style={{
              ...S.btnSm,
              background: status === s ? 'linear-gradient(135deg,#8B5CF6,#6D28D9)' : '#22222E',
              color: status === s ? '#fff' : '#A1A1AA',
              border: `1px solid ${status === s ? 'transparent' : '#2A2A38'}`,
              textTransform: 'capitalize',
            }}
          >{s}</button>
        ))}
      </div>

      {isLoading ? (
        <div className="skeleton" style={{ height: '200px', borderRadius: '12px' }} />
      ) : reviews.length === 0 ? (
        <p style={S.empty}>No {status} reviews.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {reviews.map((r) => (
            <div key={r._id} style={{ ...S.card, padding: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, color: '#F5F5F7', marginBottom: '4px', fontSize: '0.875rem' }}>
                    {r.user?.name || 'Unknown'}
                    <span style={{ color: '#71717A', fontWeight: 400, fontSize: '0.75rem', marginLeft: '8px' }}>
                      • {r.mediaType} #{r.tmdbId} • {r.rating}/10
                    </span>
                  </p>
                  {r.content && <p className="line-clamp-2" style={{ color: '#A1A1AA', fontSize: '0.82rem', lineHeight: 1.5 }}>{r.content}</p>}
                  <p style={{ color: '#71717A', fontSize: '0.72rem', marginTop: '4px' }}>{new Date(r.createdAt).toLocaleString()}</p>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                  {status !== 'approved' && (
                    <button onClick={() => moderate(r._id, 'approved')}
                      style={{ ...S.btnSm, background: 'rgba(34,197,94,0.1)', color: '#22C55E', border: '1px solid rgba(34,197,94,0.3)' }}>
                      <CheckCircle size={12} /> Approve
                    </button>
                  )}
                  {status !== 'rejected' && (
                    <button onClick={() => moderate(r._id, 'rejected')}
                      style={{ ...S.btnSm, background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.3)' }}>
                      <XCircle size={12} /> Reject
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Reports tab
   ──────────────────────────────────────────────────────────────────────────── */
function ReportsTab() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin', 'reports', 'open'],
    queryFn:  async () => { const { data: res } = await adminApi.reports({ status: 'open' }); return res; },
    staleTime: 15000,
  });

  const updateReport = async (id, status) => {
    try { await adminApi.updateReport(id, status); refetch(); } catch { /* */ }
  };

  const reports = data?.data || [];

  return isLoading ? (
    <div className="skeleton" style={{ height: '200px', borderRadius: '12px' }} />
  ) : reports.length === 0 ? (
    <div style={S.empty}>
      <CheckCircle size={36} color="#22C55E" style={{ margin: '0 auto 0.75rem' }} />
      <p>No open reports 🎉</p>
    </div>
  ) : (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {reports.map((r) => (
        <div key={r._id} style={{ ...S.card, padding: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
            <div>
              <p style={{ fontWeight: 600, color: '#F5F5F7', marginBottom: '4px', fontSize: '0.875rem', textTransform: 'capitalize' }}>
                {r.reason?.replace('_', ' ')}
                <span style={{ marginLeft: '8px', display: 'inline-block', padding: '1px 7px', borderRadius: '20px', fontSize: '0.65rem', fontWeight: 700, background: 'rgba(245,158,11,0.15)', color: '#F59E0B' }}>{r.contentType}</span>
              </p>
              {r.reporter?.name && <p style={{ color: '#71717A', fontSize: '0.8rem' }}>Reported by: {r.reporter.name}</p>}
              {r.details && <p style={{ color: '#71717A', fontSize: '0.8rem', marginTop: '4px' }}>{r.details}</p>}
              <p style={{ color: '#71717A', fontSize: '0.72rem', marginTop: '4px' }}>{new Date(r.createdAt).toLocaleString()}</p>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
              <button onClick={() => updateReport(r._id, 'reviewed')}
                style={{ ...S.btnSm, background: 'rgba(34,197,94,0.1)', color: '#22C55E', border: '1px solid rgba(34,197,94,0.3)' }}>
                <CheckCircle size={12} /> Reviewed
              </button>
              <button onClick={() => updateReport(r._id, 'dismissed')}
                style={{ ...S.btnSm, background: '#22222E', color: '#A1A1AA', border: '1px solid #2A2A38' }}>
                Dismiss
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Main page
   ──────────────────────────────────────────────────────────────────────────── */
export default function AdminPage() {
  const navigate                   = useNavigate();
  const { isAdmin, user, loading } = useAuth();
  const [activeTab, setActiveTab]  = useState('overview');
  const [timedOut,  setTimedOut]   = useState(false);

  /* Timeout: if auth check takes > 8s, stop spinning and show access denied */
  useEffect(() => {
    if (!loading) return;
    const id = setTimeout(() => setTimedOut(true), 8000);
    return () => clearTimeout(id);
  }, [loading]);

  /* Loading (with timeout guard) */
  if (loading && !timedOut) {
    return (
      <div style={{ minHeight: '100vh', background: '#101014', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem' }}>
        <div style={S.spinner} />
        <p style={{ color: '#71717A', fontSize: '0.85rem' }}>Verifying access…</p>
      </div>
    );
  }

  /* Not an admin */
  if (!isAdmin) {
    return (
      <div style={S.page}>
        <Header />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', padding: '2rem', textAlign: 'center' }}>
          <ShieldCheck size={56} color="#2A2A38" />
          <h1 style={{ fontSize: '1.5rem', fontFamily: 'Lexend, sans-serif', color: '#F5F5F7' }}>Admin Access Required</h1>
          <p style={{ color: '#A1A1AA', maxWidth: '28rem', lineHeight: 1.65 }}>
            This page requires the{' '}
            <span style={{ background: 'rgba(139,92,246,0.2)', color: '#8B5CF6', padding: '1px 8px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>ADMIN</span>
            {' '}role.{!user && ' Sign in with an admin account to continue.'}
          </p>
          <p style={{ color: '#71717A', fontSize: '0.8rem' }}>
            Admin email: <strong style={{ color: '#A1A1AA' }}>admin@vyora.dev</strong> / password: <strong style={{ color: '#A1A1AA' }}>vyora-admin-2024</strong>
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button onClick={() => navigate('/')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '0.6rem 1.2rem', background: 'linear-gradient(135deg,#8B5CF6,#6D28D9)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
              <ArrowLeft size={15} /> Back to Home
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const CONTENT = {
    overview: <OverviewTab />,
    users:    <UsersTab />,
    reviews:  <ReviewsTab />,
    reports:  <ReportsTab />,
  };

  return (
    <div style={S.page}>
      <Header />
      <div style={S.wrap}>
        <div style={S.inner}>
          {/* Page title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(139,92,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <ShieldCheck size={22} color="#8B5CF6" />
            </div>
            <div>
              <h1 style={{ fontFamily: 'Lexend, sans-serif', fontWeight: 700, fontSize: '1.5rem', color: '#F5F5F7', margin: 0 }}>
                Admin Dashboard
              </h1>
              <p style={{ color: '#71717A', fontSize: '0.8rem', margin: 0 }}>
                {user?.name} · {user?.email}
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: '4px', background: '#191922', borderRadius: '12px', padding: '4px', marginBottom: '1.5rem', overflowX: 'auto', flexShrink: 0 }}>
            {TABS.map(({ id, label, Icon }) => (
              <button key={id} onClick={() => setActiveTab(id)} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 16px', border: 'none', borderRadius: '8px',
                background: activeTab === id ? '#8B5CF6' : 'transparent',
                color: activeTab === id ? '#fff' : '#A1A1AA',
                cursor: 'pointer', fontSize: '0.85rem',
                fontWeight: activeTab === id ? 600 : 400,
                fontFamily: 'inherit', transition: 'all 0.15s', flexShrink: 0,
              }}>
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="animate-fade-in">
            {CONTENT[activeTab]}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
