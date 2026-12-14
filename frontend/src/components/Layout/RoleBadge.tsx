import React from 'react';
import { UserRole } from '../../types';
import { Shield, BookOpen, GraduationCap, Award } from 'lucide-react';

interface RoleBadgeProps {
  role: UserRole | string;
  size?: 'sm' | 'md';
}

export const RoleBadge: React.FC<RoleBadgeProps> = ({ role, size = 'sm' }) => {
  const getIcon = () => {
    switch (role) {
      case 'ADMIN':
        return <Shield size={size === 'sm' ? 12 : 14} />;
      case 'REGISTRAR':
        return <BookOpen size={size === 'sm' ? 12 : 14} />;
      case 'INSTRUCTOR':
        return <Award size={size === 'sm' ? 12 : 14} />;
      case 'STUDENT':
        return <GraduationCap size={size === 'sm' ? 12 : 14} />;
      default:
        return null;
    }
  };

  const getStyle = () => {
    switch (role) {
      case 'ADMIN':
        return { bg: 'rgba(239, 68, 68, 0.15)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)' };
      case 'REGISTRAR':
        return { bg: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)' };
      case 'INSTRUCTOR':
        return { bg: 'rgba(14, 165, 233, 0.15)', color: '#38bdf8', border: '1px solid rgba(14, 165, 233, 0.3)' };
      case 'STUDENT':
        return { bg: 'rgba(16, 185, 129, 0.15)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.3)' };
      default:
        return { bg: 'rgba(148, 163, 184, 0.15)', color: '#94a3b8', border: '1px solid rgba(148, 163, 184, 0.3)' };
    }
  };

  const style = getStyle();

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.35rem',
        padding: size === 'sm' ? '0.2rem 0.55rem' : '0.3rem 0.75rem',
        fontSize: size === 'sm' ? '0.725rem' : '0.8rem',
        fontWeight: 700,
        borderRadius: '9999px',
        backgroundColor: style.bg,
        color: style.color,
        border: style.border,
        letterSpacing: '0.03em',
      }}
    >
      {getIcon()}
      {role}
    </span>
  );
};
