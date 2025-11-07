import React from 'react';
import './Common.css';

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'medium', 
  onClick, 
  disabled = false,
  loading = false,
  fullWidth = false,
  icon,
  type = 'button'
}) => {
  const className = `
    btn 
    btn-${variant} 
    btn-${size}
    ${fullWidth ? 'btn-block' : ''}
    ${loading ? 'btn-loading' : ''}
  `.trim();

  return (
    <button
      type={type}
      className={className}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? (
        <span className="loading-spinner"></span>
      ) : (
        <>
          {icon && <span className="btn-icon">{icon}</span>}
          {children}
        </>
      )}
    </button>
  );
};

export default Button;