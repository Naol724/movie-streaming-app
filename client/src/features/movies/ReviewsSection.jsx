import { useState, useEffect } from 'react';
import { Star, Send, Trash2, Pencil, MessageSquare, AlertCircle, ChevronDown } from 'lucide-react';
import { reviewsApi } from '../../services/api.js';
import { useAuth } from '../auth/AuthContext.jsx';

/* ─── Star picker ────────────────────────────────────────────── */
function StarPicker({ value, onChange, size = 20 }) {
  const [hovered, setHovered] = useState(0);
  const display = hovered || value;
  return (
    <div style={{ display: 'flex', gap: '2px' }}>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
        <button
          key={n}
          type="button"
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(n)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '1px' }}
          aria-label={`Rate ${n}`}
        >
          <Star
            size={size}
            style={{
              fill:  n <= display ? '#F59E0B' : 'none',
              color: n <= display ? '#F59E0B' : '#2A2A38',
              transition: 'all 0.1s',
            }}
          />
        </button>
      ))}
    </div>
  );
}

/* ─── Single review card ─────────────────────────────────────── */
function ReviewCard({ review, currentUserId, onDelete, onEdit }) {
  const initials = review.user?.name?.charAt(0)?.toUpperCase() || '?';
  const isOwner  = currentUserId && review.user?._id === currentUserId;
  const dateStr  = new Date(review.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <div style={{
      background: '#191922', border: '1px solid #2A2A38', borderRadius: '12px',
      padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem',
      transition: 'border-color 0.15s',
    }}>
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
        {/* Avatar */}
        <div style={{
          width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg,#8B5CF6,#6D28D9)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.9rem', fontWeight: 700, color: '#fff',
        }}>
          {initials}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 600, fontSize: '0.875rem', color: '#F5F5F7' }}>
              {review.user?.name || 'Anonymous'}
            </span>
            {/* Star rating */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              {[1,2,3,4,5].map((s) => (
                <Star key={s} size={12} style={{
                  fill:  s <= Math.round(review.rating / 2) ? '#F59E0B' : 'none',
                  color: s <= Math.round(review.rating / 2) ? '#F59E0B' : '#2A2A38',
                }} />
              ))}
              <span style={{ fontSize: '0.72rem', color: '#A1A1AA', marginLeft: '2px' }}>
                {review.rating}/10
              </span>
            </div>
            {review.containsSpoilers && (
              <span style={{
                fontSize: '0.6rem', fontWeight: 700, padding: '1px 6px', borderRadius: '4px',
                background: 'rgba(245,158,11,0.15)', color: '#F59E0B',
                border: '1px solid rgba(245,158,11,0.3)', textTransform: 'uppercase',
              }}>Spoiler</span>
            )}
          </div>
          <span style={{ fontSize: '0.72rem', color: '#71717A' }}>{dateStr}</span>
        </div>

        {/* Owner actions */}
        {isOwner && (
          <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
            <button onClick={() => onEdit(review)} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#71717A', padding: '4px', borderRadius: '6px',
              transition: 'color 0.15s',
            }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#8B5CF6'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#71717A'; }}
            >
              <Pencil size={14} />
            </button>
            <button onClick={() => onDelete(review._id)} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#71717A', padding: '4px', borderRadius: '6px',
              transition: 'color 0.15s',
            }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#EF4444'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#71717A'; }}
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Review body */}
      {review.content && (
        <p style={{ fontSize: '0.875rem', color: '#A1A1AA', lineHeight: 1.7, margin: 0 }}>
          {review.content}
        </p>
      )}
    </div>
  );
}

/* ─── Write / edit review form ───────────────────────────────── */
function ReviewForm({ tmdbId, mediaType, existing, onSaved, onCancel }) {
  const [rating,   setRating]   = useState(existing?.rating || 7);
  const [content,  setContent]  = useState(existing?.content || '');
  const [spoiler,  setSpoiler]  = useState(existing?.containsSpoilers || false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { tmdbId, mediaType, rating, content: content.trim(), containsSpoilers: spoiler };
      if (existing) {
        await reviewsApi.update(existing._id, { rating, content: content.trim(), containsSpoilers: spoiler });
      } else {
        await reviewsApi.create(payload);
      }
      onSaved?.();
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not save review. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} style={{
      background: '#191922', border: '1px solid #8B5CF6',
      borderRadius: '12px', padding: '1.25rem',
      display: 'flex', flexDirection: 'column', gap: '1rem',
      boxShadow: '0 0 0 3px rgba(139,92,246,0.1)',
    }}>
      <h3 style={{ fontFamily: 'Lexend, sans-serif', fontSize: '1rem', fontWeight: 600, color: '#F5F5F7', margin: 0 }}>
        {existing ? 'Edit Review' : 'Write a Review'}
      </h3>

      {/* Rating */}
      <div>
        <label style={{ display: 'block', fontSize: '0.78rem', color: '#71717A', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Your Rating
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <StarPicker value={rating} onChange={setRating} size={18} />
          <span style={{ fontSize: '0.85rem', color: '#F59E0B', fontWeight: 600 }}>{rating}/10</span>
        </div>
      </div>

      {/* Content */}
      <div>
        <label style={{ display: 'block', fontSize: '0.78rem', color: '#71717A', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Review (optional)
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={2000}
          rows={4}
          placeholder="Share your thoughts about this title…"
          style={{
            width: '100%', background: '#22222E', border: '1px solid #2A2A38',
            borderRadius: '8px', padding: '0.75rem', color: '#F5F5F7',
            fontSize: '0.875rem', fontFamily: 'inherit', resize: 'vertical',
            outline: 'none', transition: 'border-color 0.15s', boxSizing: 'border-box',
          }}
          onFocus={(e) => { e.target.style.borderColor = '#8B5CF6'; }}
          onBlur={(e)  => { e.target.style.borderColor = '#2A2A38'; }}
        />
        <p style={{ fontSize: '0.68rem', color: '#71717A', marginTop: '3px' }}>
          {content.length}/2000 characters
        </p>
      </div>

      {/* Spoiler toggle */}
      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.85rem', color: '#A1A1AA' }}>
        <input type="checkbox" checked={spoiler} onChange={(e) => setSpoiler(e.target.checked)}
          style={{ width: '15px', height: '15px', accentColor: '#8B5CF6', cursor: 'pointer' }} />
        Contains spoilers
      </label>

      {/* Error */}
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0.6rem 0.9rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px' }}>
          <AlertCircle size={14} color="#EF4444" />
          <span style={{ fontSize: '0.8rem', color: '#EF4444' }}>{error}</span>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
        {onCancel && (
          <button type="button" onClick={onCancel} style={{
            padding: '0.5rem 1rem', background: 'none', border: '1px solid #2A2A38',
            color: '#A1A1AA', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem', fontFamily: 'inherit',
          }}>
            Cancel
          </button>
        )}
        <button type="submit" disabled={loading} style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          padding: '0.5rem 1.25rem',
          background: loading ? '#2A2A38' : 'linear-gradient(135deg,#8B5CF6,#6D28D9)',
          color: '#fff', border: 'none', borderRadius: '8px',
          cursor: loading ? 'not-allowed' : 'pointer',
          fontSize: '0.875rem', fontWeight: 600, fontFamily: 'inherit',
        }}>
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              Saving…
            </span>
          ) : (
            <><Send size={14} /> {existing ? 'Update Review' : 'Post Review'}</>
          )}
        </button>
      </div>
    </form>
  );
}

/* ─── Main ReviewsSection ────────────────────────────────────── */
export default function ReviewsSection({ tmdbId, mediaType }) {
  const { user, isAuthenticated } = useAuth();

  const [reviews,    setReviews]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [page,       setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [myReview,   setMyReview]   = useState(null);
  const [showForm,   setShowForm]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [serverUp,   setServerUp]   = useState(true);

  const load = async (pg = 1) => {
    setLoading(true);
    try {
      const res = await reviewsApi.getForMovie(tmdbId, mediaType, pg);
      const data = res.data?.data || [];
      setReviews(pg === 1 ? data : (prev) => [...prev, ...data]);
      setTotalPages(res.data?.pagination?.totalPages || 1);
      setPage(pg);
      // Check if logged-in user already has a review
      if (user) {
        const mine = data.find((r) => r.user?._id === user.id);
        if (mine) setMyReview(mine);
      }
    } catch {
      setServerUp(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(1); }, [tmdbId, mediaType]);

  const handleSaved = () => {
    setShowForm(false);
    setEditTarget(null);
    load(1);
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await reviewsApi.delete(reviewId);
      setMyReview(null);
      load(1);
    } catch { /* ignore */ }
  };

  const handleEdit = (review) => {
    setEditTarget(review);
    setShowForm(true);
    document.getElementById('review-form-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  if (!serverUp) return null; // silently hide if backend is down

  const hasMyReview = reviews.some((r) => r.user?._id === user?.id);

  return (
    <section style={{ marginTop: '3rem' }}>
      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h2 style={{ fontFamily: 'Lexend, sans-serif', fontSize: '1.3rem', fontWeight: 700, color: '#F5F5F7', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MessageSquare size={20} color="#8B5CF6" />
          Reviews
          {reviews.length > 0 && (
            <span style={{ fontSize: '0.78rem', fontWeight: 500, color: '#71717A', fontFamily: 'Inter, sans-serif' }}>
              ({reviews.length})
            </span>
          )}
        </h2>

        {/* Write review button */}
        {isAuthenticated && !hasMyReview && !showForm && (
          <button
            onClick={() => { setEditTarget(null); setShowForm(true); }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '0.5rem 1.1rem',
              background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.4)',
              color: '#A78BFA', borderRadius: '8px', cursor: 'pointer',
              fontSize: '0.85rem', fontWeight: 600, fontFamily: 'inherit',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(139,92,246,0.25)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(139,92,246,0.15)'; }}
          >
            <Pencil size={14} /> Write a Review
          </button>
        )}
        {!isAuthenticated && (
          <span style={{ fontSize: '0.8rem', color: '#71717A' }}>
            Sign in to write a review
          </span>
        )}
      </div>

      {/* Review form */}
      <div id="review-form-anchor">
        {showForm && (
          <div style={{ marginBottom: '1.5rem' }}>
            <ReviewForm
              tmdbId={tmdbId}
              mediaType={mediaType}
              existing={editTarget}
              onSaved={handleSaved}
              onCancel={() => { setShowForm(false); setEditTarget(null); }}
            />
          </div>
        )}
      </div>

      {/* Loading */}
      {loading && page === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ height: '100px', borderRadius: '12px' }} />
          ))}
        </div>
      )}

      {/* Reviews list */}
      {!loading && reviews.length === 0 && !showForm && (
        <div style={{ padding: '2.5rem', textAlign: 'center', background: '#191922', borderRadius: '12px', border: '1px solid #2A2A38' }}>
          <MessageSquare size={36} color="#2A2A38" style={{ margin: '0 auto 0.75rem' }} />
          <p style={{ color: '#71717A', fontSize: '0.875rem' }}>
            {isAuthenticated ? 'No reviews yet. Be the first to review this title!' : 'No reviews yet.'}
          </p>
        </div>
      )}

      {reviews.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {reviews.map((review) => (
            <ReviewCard
              key={review._id}
              review={review}
              currentUserId={user?.id}
              onDelete={handleDelete}
              onEdit={handleEdit}
            />
          ))}
        </div>
      )}

      {/* Load more */}
      {!loading && page < totalPages && (
        <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
          <button
            onClick={() => load(page + 1)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '0.6rem 1.5rem', background: '#191922',
              border: '1px solid #2A2A38', color: '#A1A1AA',
              borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem',
              fontFamily: 'inherit', transition: 'all 0.15s',
            }}
          >
            <ChevronDown size={16} /> Load more reviews
          </button>
        </div>
      )}
    </section>
  );
}
