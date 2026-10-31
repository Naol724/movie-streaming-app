import React from 'react';
import { useApp } from '../../context/AppContext';
import './Toast.css';

const Toast = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((item) => (
        <button key={item.id} className="toast" onClick={() => dismissToast(item.id)}>
          {item.message}
        </button>
      ))}
    </div>
  );
};

export default Toast;
