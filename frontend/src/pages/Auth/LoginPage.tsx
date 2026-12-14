import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import { Lock, Mail, Loader2, Sparkles, UserCheck, Shield, BookOpen, Award, GraduationCap } from 'lucide-react';
import { FormField } from '../../components/Forms/FormField';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    setGeneralError(null);

    try {
      const user = await login(email, password);
      toast.success('Welcome back!', `Logged in as ${user.name} (${user.role})`);
      navigate('/dashboard');
    } catch (err: any) {
      const fieldErrors = getValidationErrors(err);
      if (fieldErrors) {
        setErrors(fieldErrors);
      }
      const msg = getApiErrorMessage(err, 'Invalid email or password.');
      setGeneralError(msg);
      toast.error('Authentication failed', msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        background: 'radial-gradient(ellipse at 50% 20%, rgba(37, 99, 235, 0.18) 0%, #0b0f19 75%)',
      }}
    >
      <div style={{ width: '100%', maxWidth: '440px' }}>
        {/* Brand Banner */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              margin: '0 auto 1rem',
              borderRadius: 'var(--radius-lg)',
              background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 24px rgba(59, 130, 246, 0.5)',
            }}
          >
            <Sparkles size={28} color="#fff" />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.03em' }}>
            SIMS Portal
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
            Student Information Management REST API Client
          </p>
        </div>

        {/* Login Card */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.35rem', color: '#fff' }}>
            Sign In
          </h2>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Enter your credentials to access protected academic endpoints.
          </p>

          {generalError && (
            <div
              style={{
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#f87171',
                fontSize: '0.85rem',
                marginBottom: '1.25rem',
              }}
            >
              {generalError}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <FormField
              label="Email Address"
              name="email"
              type="email"
              required
              placeholder="e.g. admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              errors={errors.email}
            />

            <FormField
              label="Password"
              name="password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              errors={errors.password}
            />

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.5rem', padding: '0.75rem' }}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <Lock size={18} />
                  <span>Sign In to SIMS</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
              Quick Demo Accounts
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => handleQuickLogin('admin@example.com', 'admin123')}
                className="btn btn-secondary btn-sm"
                style={{ justifyContent: 'flex-start', gap: '0.4rem', fontSize: '0.75rem' }}
              >
                <Shield size={14} color="#f87171" />
                <span>Admin</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('registrar@example.com', 'registrar123')}
                className="btn btn-secondary btn-sm"
                style={{ justifyContent: 'flex-start', gap: '0.4rem', fontSize: '0.75rem' }}
              >
                <BookOpen size={14} color="#fbbf24" />
                <span>Registrar</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('instructor1@example.com', 'instructor123')}
                className="btn btn-secondary btn-sm"
                style={{ justifyContent: 'flex-start', gap: '0.4rem', fontSize: '0.75rem' }}
              >
                <Award size={14} color="#38bdf8" />
                <span>Instructor</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('student1@example.com', 'student123')}
                className="btn btn-secondary btn-sm"
                style={{ justifyContent: 'flex-start', gap: '0.4rem', fontSize: '0.75rem' }}
              >
                <GraduationCap size={14} color="#34d399" />
                <span>Student</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
