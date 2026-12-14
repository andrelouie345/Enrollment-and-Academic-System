import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  Layers,
  UserCheck,
  Award,
  FileSpreadsheet,
  User as UserIcon,
  LogOut,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { RoleBadge } from './RoleBadge';

interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

interface NavSection {
  title: string;
  items: {
    label: string;
    path: string;
    icon: React.ReactNode;
    roles: string[];
  }[];
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout, hasRole } = useAuth();
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const sections: NavSection[] = [
    {
      title: 'Overview',
      items: [
        {
          label: 'Dashboard',
          path: '/dashboard',
          icon: <LayoutDashboard size={18} />,
          roles: ['ADMIN', 'REGISTRAR', 'INSTRUCTOR', 'STUDENT'],
        },
      ],
    },
    {
      title: 'Academics & Curriculum',
      items: [
        {
          label: 'Students Directory',
          path: '/students',
          icon: <Users size={18} />,
          roles: ['ADMIN', 'REGISTRAR'],
        },
        {
          label: 'Degree Programs',
          path: '/programs',
          icon: <GraduationCap size={18} />,
          roles: ['ADMIN', 'REGISTRAR'],
        },
        {
          label: 'Courses Catalog',
          path: '/courses',
          icon: <BookOpen size={18} />,
          roles: ['ADMIN', 'REGISTRAR'],
        },
        {
          label: 'Academic Terms',
          path: '/academic-terms',
          icon: <Calendar size={18} />,
          roles: ['ADMIN', 'REGISTRAR'],
        },
        {
          label: 'Course Offerings',
          path: '/course-offerings',
          icon: <Layers size={18} />,
          roles: ['ADMIN', 'REGISTRAR', 'INSTRUCTOR'],
        },
      ],
    },
    {
      title: 'Records & Transactions',
      items: [
        {
          label: 'Enrollment Desk',
          path: '/enrollments',
          icon: <UserCheck size={18} />,
          roles: ['ADMIN', 'REGISTRAR'],
        },
        {
          label: user?.role === 'STUDENT' ? 'My Grades' : 'Grades Management',
          path: '/grades',
          icon: <Award size={18} />,
          roles: ['ADMIN', 'REGISTRAR', 'INSTRUCTOR', 'STUDENT'],
        },
        {
          label: user?.role === 'STUDENT' ? 'My Academic Record' : 'Academic Records',
          path: '/academic-record',
          icon: <FileSpreadsheet size={18} />,
          roles: ['ADMIN', 'REGISTRAR', 'STUDENT'],
        },
      ],
    },
    {
      title: 'Account',
      items: [
        {
          label: 'My Profile',
          path: '/profile',
          icon: <UserIcon size={18} />,
          roles: ['ADMIN', 'REGISTRAR', 'INSTRUCTOR', 'STUDENT'],
        },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop — only shown on mobile when sidebar is open */}
      {isMobile && isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            zIndex: 90,
            backdropFilter: 'blur(6px)',
          }}
        />
      )}

      <aside
        style={{
          width: '265px',
          background: 'linear-gradient(180deg, #0d1322 0%, #090e1a 100%)',
          borderRight: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          position: isMobile ? 'fixed' : 'sticky',
          top: 0,
          left: 0,
          zIndex: 95,
          transform: isMobile ? (isOpen ? 'translateX(0)' : 'translateX(-100%)') : 'none',
          transition: 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Brand Header */}
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.85rem',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 16px rgba(59, 130, 246, 0.4)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
            }}
          >
            <Sparkles size={20} color="#fff" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.05rem', letterSpacing: '-0.02em', color: '#fff' }}>
              SIMS Portal
            </div>
            <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span className="status-dot" style={{ backgroundColor: '#10b981', boxShadow: '0 0 6px rgba(16,185,129,0.8)' }} />
              REST API v1 Connected
            </div>
          </div>
        </div>

        {/* User Card */}
        {user && (
          <div
            style={{
              padding: '0.9rem 1.15rem',
              margin: '0.85rem 1rem 0.25rem',
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '160px' }}>
                {user.name}
              </div>
              <RoleBadge role={user.role} size="sm" />
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user.email}
            </div>
          </div>
        )}

        {/* Navigation Sections */}
        <nav
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '0.5rem 0.75rem',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {sections.map((section) => {
            const visibleItems = section.items.filter((item) => hasRole(item.roles as any));
            if (visibleItems.length === 0) return null;

            return (
              <div key={section.title} style={{ marginBottom: '0.4rem' }}>
                <div className="sidebar-section-title">{section.title}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  {visibleItems.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      style={({ isActive }) => ({
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.625rem 0.85rem',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.85rem',
                        fontWeight: isActive ? 600 : 500,
                        color: isActive ? '#ffffff' : 'var(--text-secondary)',
                        background: isActive
                          ? 'linear-gradient(90deg, rgba(59, 130, 246, 0.22) 0%, rgba(59, 130, 246, 0.06) 100%)'
                          : 'transparent',
                        borderLeft: isActive ? '3px solid #3b82f6' : '3px solid transparent',
                        textDecoration: 'none',
                        transition: 'all 0.15s ease',
                      })}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ color: 'inherit', display: 'flex' }}>{item.icon}</span>
                        <span>{item.label}</span>
                      </div>
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Footer / Logout */}
        <div
          style={{
            padding: '1rem',
            borderTop: '1px solid var(--border-subtle)',
            background: 'rgba(11, 15, 25, 0.5)',
          }}
        >
          <button
            onClick={() => logout()}
            className="btn btn-ghost"
            style={{
              width: '100%',
              justifyContent: 'flex-start',
              color: '#f87171',
              gap: '0.65rem',
              fontSize: '0.85rem',
            }}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
