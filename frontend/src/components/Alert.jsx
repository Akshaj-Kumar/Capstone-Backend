import React from 'react';
import { AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';

const Alert = ({ type = 'info', message, onClose }) => {
  if (!message) return null;

  const icons = {
    error: <AlertCircle size={18} className="text-error" />,
    success: <CheckCircle size={18} className="text-success" />,
    warning: <AlertTriangle size={18} className="text-warning" />,
    info: <Info size={18} className="text-info" />
  };

  return (
    <div className={`form-alert alert-${type}`}>
      {icons[type] || icons.info}
      <span className="alert-text">{message}</span>
      {onClose && (
        <button onClick={onClose} className="alert-close-btn" type="button">
          ×
        </button>
      )}
    </div>
  );
};

export default Alert;
