import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLocation, Link } from 'react-router-dom';
import { Menu, User as UserIcon, Shield, ChevronRight, Bell, Sparkles } from 'lucide-react';
import { RoleBadge } from './RoleBadge';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [pillHovered, setPillHovered] = useState(false);
  const [isNarrow, setIsNarrow] = useState(() => window.innerWidth < 640);

  useEffect(() => {
    const onResize = () => setIsNarrow(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const getPageBreadcrumb = () => {
    const path = location.pathname;
    switch (path) {
      case '/dashboard':
        return 'Dashboard Overview';
      case '/students':
        return 'Student Directory';
      case '/programs':
        return 'Degree Programs';
      case '/courses':
        return 'Courses Catalog';
      case '/academic-terms':
        return 'Academic Terms';
      case '/course-offerings':
        return 'Course Offerings';
      case '/enrollments':
        return 'Enrollment Desk';
      case '/grades':
        return user?.role === 'STUDENT' ? 'My Grade Records' : 'Grades Management';
      case '/academic-record':
        return user?.role === 'STUDENT' ? 'Academic Transcript' : 'Student Academic Records';
      case '/profile':
        return 'Account Profile';
      default:
        return 'Management Portal';
    }
  };

  return (
    <header
      style={{
        height: '60px',
        background: 'rgba(11, 15, 25, 0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1.75rem',
        position: 'sticky',
        top: 0,
        zIndex: 80,
      }}
    >
      {/* Left: Mobile Toggle & Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={onToggleSidebar}
          className="btn btn-ghost btn-sm"
          style={{ padding: '0.4rem', color: 'var(--text-secondary)' }}
          aria-label="Toggle navigation menu"
        >
          <Menu size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>Portal</span>
          <ChevronRight size={14} color="var(--text-muted)" />
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{getPageBreadcrumb()}</span>
        </div>
      </div>

      {/* Right: Status Pill & Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        {/* Status Indicator — hidden on narrow screens */}
        {!isNarrow && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.25rem 0.65rem',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              fontSize: '0.75rem',
              color: '#34d399',
              fontWeight: 600,
            }}
          >
            <span className="status-dot" style={{ backgroundColor: '#10b981', boxShadow: '0 0 6px rgba(16,185,129,0.8)' }} />
            <span>System Online</span>
          </div>
        )}

        {/* User Pill */}
        {user && (
          <Link
            to="/profile"
            onMouseEnter={() => setPillHovered(true)}
            onMouseLeave={() => setPillHovered(false)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              textDecoration: 'none',
              padding: '0.35rem 0.65rem',
              borderRadius: 'var(--radius-full)',
              background: pillHovered ? 'rgba(255, 255, 255, 0.07)' : 'rgba(255, 255, 255, 0.03)',
              border: pillHovered ? '1px solid var(--border-hover)' : '1px solid var(--border-subtle)',
              transition: 'all 0.15s ease',
            }}
          >
            <div
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.3) 0%, rgba(37, 99, 235, 0.5) 100%)',
                border: '1px solid rgba(59, 130, 246, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#93c5fd',
              }}
            >
              <UserIcon size={15} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', lineHeight: 1.2 }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>{user.name}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{user.role}</span>
            </div>
          </Link>
        )}
      </div>
    </header>
  );
};
