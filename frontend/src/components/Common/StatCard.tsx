import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color?: string;
  change?: string;
  description?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  color = '#3b82f6',
  change,
  description,
}) => {
  return (
    <div
      className="glass-card"
      style={{
        padding: '1.25rem 1.4rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        minHeight: '130px',
      }}
    >
      {/* Soft Ambient Light Glow */}
      <div
        style={{
          position: 'absolute',
          top: '-25px',
          right: '-25px',
          width: '90px',
          height: '90px',
          borderRadius: '50%',
          background: color,
          opacity: 0.12,
          filter: 'blur(22px)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <span style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.01em' }}>
          {title}
        </span>
        <div
          style={{
            width: '38px',
            height: '38px',
            borderRadius: 'var(--radius-md)',
            background: `${color}18`,
            border: `1px solid ${color}35`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: color,
            boxShadow: `0 0 12px ${color}1a`,
          }}
        >
          {icon}
        </div>
      </div>

      <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em', lineHeight: 1 }}>
        {value}
      </div>

      {(change || description) && (
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          {change && (
            <span
              style={{
                color: '#34d399',
                fontWeight: 700,
                background: 'rgba(16, 185, 129, 0.12)',
                padding: '0.1rem 0.4rem',
                borderRadius: 'var(--radius-xs)',
              }}
            >
              {change}
            </span>
          )}
          <span>{description}</span>
        </div>
      )}
    </div>
  );
};
