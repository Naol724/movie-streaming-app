import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';

export default function Toast() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map(({ id, message }) => (
        <div key={id} className="toast-item">
          <div className="toast-dot" />
          <span style={{ flex: 1, fontSize: '0.85rem' }}>{message}</span>
          <button className="toast-dismiss" onClick={() => dismissToast(id)} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
