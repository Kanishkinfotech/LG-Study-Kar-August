import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  style,
  ...props
}) => {
  const baseStyle: React.CSSProperties = {
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontWeight: 600,
    borderRadius: '6px',
    border: '1px solid transparent',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  };

  const variantStyles: Record<string, React.CSSProperties> = {
    primary: { backgroundColor: '#1e3a8a', color: '#ffffff', borderColor: '#1e3a8a' },
    secondary: { backgroundColor: '#0f766e', color: '#ffffff', borderColor: '#0f766e' },
    outline: { backgroundColor: 'transparent', color: '#1e3a8a', borderColor: '#1e3a8a' },
    ghost: { backgroundColor: 'transparent', color: '#374151' },
  };

  const sizeStyles: Record<string, React.CSSProperties> = {
    sm: { padding: '6px 12px', fontSize: '13px' },
    md: { padding: '8px 16px', fontSize: '14px' },
    lg: { padding: '12px 24px', fontSize: '16px' },
  };

  return React.createElement(
    'button',
    {
      style: {
        ...baseStyle,
        ...variantStyles[variant],
        ...sizeStyles[size],
        ...style,
      },
      ...props,
    },
    children
  );
};

export interface CardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export const Card: React.FC<CardProps> = ({ title, subtitle, children, style }) => {
  return React.createElement(
    'div',
    {
      style: {
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        border: '1px solid #e5e7eb',
        padding: '20px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
        ...style,
      },
    },
    title
      ? React.createElement('h3', { style: { margin: '0 0 4px 0', fontSize: '18px', color: '#111827' } }, title)
      : null,
    subtitle
      ? React.createElement('p', { style: { margin: '0 0 16px 0', fontSize: '14px', color: '#6b7280' } }, subtitle)
      : null,
    children
  );
};

export interface BadgeProps {
  label: string;
  variant?: 'info' | 'success' | 'warning' | 'error';
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'info' }) => {
  const styles: Record<string, React.CSSProperties> = {
    info: { backgroundColor: '#dbeafe', color: '#1e40af' },
    success: { backgroundColor: '#d1fae5', color: '#065f46' },
    warning: { backgroundColor: '#fef3c7', color: '#92400e' },
    error: { backgroundColor: '#fee2e2', color: '#991b1b' },
  };

  return React.createElement(
    'span',
    {
      style: {
        display: 'inline-block',
        padding: '2px 8px',
        borderRadius: '9999px',
        fontSize: '12px',
        fontWeight: 600,
        ...styles[variant],
      },
    },
    label
  );
};
