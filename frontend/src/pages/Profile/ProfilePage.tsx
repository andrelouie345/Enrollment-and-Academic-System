import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { RoleBadge } from '../../components/Layout/RoleBadge';
import { User, Key, Shield, Clock, CheckCircle2 } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, token } = useAuth();

  return (
    <div className="page-wrapper">
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 className="page-title">
          <User size={26} color="#3b82f6" />
          <span>My Profile & Security</span>
        </h1>
        <p className="page-subtitle">Authenticated identity and API session credentials</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {/* User Account Info */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: '1.5rem',
                fontWeight: 700,
                boxShadow: '0 0 16px rgba(59, 130, 246, 0.4)',
              }}
            >
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>{user?.name}</h2>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                {user?.email}
              </div>
              <div style={{ marginTop: '0.4rem' }}>
                {user?.role && <RoleBadge role={user.role} size="md" />}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>User ID</div>
              <div style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{user?.id}</div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Status</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#34d399', fontWeight: 600, fontSize: '0.9rem' }}>
                <CheckCircle2 size={16} />
                <span>{user?.status || 'ACTIVE'}</span>
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Account Role</div>
              <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{user?.role}</div>
            </div>
          </div>
        </div>

        {/* API Token & Security Details */}
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}>
              <Key size={20} />
            </div>
            <h3 style={{ fontSize: '1.1rem', color: '#fff' }}>Sanctum API Bearer Token</h3>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
            Your client makes requests to <code style={{ fontFamily: 'var(--font-mono)' }}>http://localhost:8000/api/v1</code> attaching this cryptographic token in the <code style={{ fontFamily: 'var(--font-mono)' }}>Authorization: Bearer</code> header.
          </p>

          <div className="form-group">
            <label className="form-label">Current Session Token</label>
            <textarea
              readOnly
              rows={4}
              className="form-textarea"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', wordBreak: 'break-all' }}
              value={token || 'No active token'}
            />
          </div>

          <div style={{ padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', fontSize: '0.8rem', color: '#93c5fd' }}>
            <Shield size={14} style={{ display: 'inline', marginRight: '0.35rem', verticalAlign: 'text-bottom' }} />
            Tokens are stored securely in client memory & storage, protected by server-side role and object-level verification.
          </div>
        </div>
      </div>
    </div>
  );
};
