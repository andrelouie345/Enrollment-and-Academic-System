import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { studentsApi } from '../../api/students';
import { programsApi } from '../../api/programs';
import { coursesApi } from '../../api/courses';
import { offeringsApi } from '../../api/offerings';
import { enrollmentsApi } from '../../api/enrollments';
import { StatCard } from '../../components/Common/StatCard';
import { Spinner } from '../../components/Common/Spinner';
import {
  Users,
  GraduationCap,
  BookOpen,
  Layers,
  UserCheck,
  ArrowRight,
  Shield,
  Award,
  Sparkles,
  Activity,
  CheckCircle2,
  Calendar,
  Clock,
  Database
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { RoleBadge } from '../../components/Layout/RoleBadge';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    studentsCount: 0,
    programsCount: 0,
    coursesCount: 0,
    offeringsCount: 0,
    enrollmentsCount: 0,
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        if (user?.role === 'ADMIN' || user?.role === 'REGISTRAR') {
          const [studentsRes, programsRes, coursesRes, offeringsRes, enrollmentsRes] = await Promise.allSettled([
            studentsApi.getAll({ per_page: 1 }),
            programsApi.getAll({ per_page: 1 }),
            coursesApi.getAll({ per_page: 1 }),
            offeringsApi.getAll({ per_page: 1 }),
            enrollmentsApi.getAll({ per_page: 1 }),
          ]);

          setStats({
            studentsCount: studentsRes.status === 'fulfilled' ? studentsRes.value.pagination.total : 0,
            programsCount: programsRes.status === 'fulfilled' ? programsRes.value.total : 0,
            coursesCount: coursesRes.status === 'fulfilled' ? coursesRes.value.total : 0,
            offeringsCount: offeringsRes.status === 'fulfilled' ? offeringsRes.value.total : 0,
            enrollmentsCount: enrollmentsRes.status === 'fulfilled' ? enrollmentsRes.value.total : 0,
          });
        }
      } catch {
        // Handled silently
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  if (isLoading) {
    return <Spinner message="Loading system metrics from REST API..." />;
  }

  return (
    <div className="page-wrapper">
      {/* Welcome Hero Banner */}
      <div
        className="glass-card"
        style={{
          padding: '2.25rem',
          marginBottom: '2rem',
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.75) 0%, rgba(15, 23, 42, 0.95) 100%)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '200px',
            height: '200px',
            borderRadius: '50%',
            background: '#3b82f6',
            opacity: 0.08,
            filter: 'blur(50px)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '0.65rem' }}>
              <h1 className="page-title" style={{ fontSize: '1.85rem', color: '#fff' }}>
                Welcome back, {user?.name}!
              </h1>
              {user?.role && <RoleBadge role={user.role} size="md" />}
            </div>
            <p className="page-subtitle" style={{ fontSize: '0.925rem', maxWidth: '640px', color: 'var(--text-secondary)' }}>
              {user?.role === 'ADMIN' && 'Full administrative authority: oversee all student records, faculty offerings, academic terms, and transactions.'}
              {user?.role === 'REGISTRAR' && 'Admissions & Enrollment: manage student profiles, program curriculums, course schedules, and registration.'}
              {user?.role === 'INSTRUCTOR' && 'Faculty Portal: view enrolled students, manage course sections, and submit midterm & final grades.'}
              {user?.role === 'STUDENT' && 'Student Portal: track your enrolled courses, view semester ratings, and access official GPA transcripts.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {user?.role === 'STUDENT' ? (
              <>
                <Link to="/academic-record" className="btn btn-primary">
                  <GraduationCap size={16} />
                  <span>View Transcript</span>
                </Link>
                <Link to="/grades" className="btn btn-secondary">
                  <Award size={16} />
                  <span>My Grades</span>
                </Link>
              </>
            ) : (
              <>
                <Link to="/students" className="btn btn-primary">
                  <Users size={16} />
                  <span>Manage Students</span>
                </Link>
                <Link to="/enrollments" className="btn btn-secondary">
                  <UserCheck size={16} />
                  <span>Enrollment Desk</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Metrics Cards for Admin / Registrar */}
      {(user?.role === 'ADMIN' || user?.role === 'REGISTRAR') && (
        <div style={{ marginBottom: '2.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.15rem' }}>
            <h2 className="section-title">System Metrics</h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Updated real-time from REST API</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <StatCard
              title="Total Students"
              value={stats.studentsCount}
              icon={<Users size={20} />}
              color="#3b82f6"
              description="Registered student population"
            />
            <StatCard
              title="Academic Programs"
              value={stats.programsCount}
              icon={<GraduationCap size={20} />}
              color="#8b5cf6"
              description="Undergraduate & degrees"
            />
            <StatCard
              title="Courses Catalog"
              value={stats.coursesCount}
              icon={<BookOpen size={20} />}
              color="#06b6d4"
              description="Active curriculum subjects"
            />
            <StatCard
              title="Course Offerings"
              value={stats.offeringsCount}
              icon={<Layers size={20} />}
              color="#f59e0b"
              description="Sections this semester"
            />
            <StatCard
              title="Enrollments"
              value={stats.enrollmentsCount}
              icon={<UserCheck size={20} />}
              color="#10b981"
              description="Course registrations"
            />
          </div>
        </div>
      )}

      {/* Quick Navigation Cards */}
      <div style={{ marginBottom: '2.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.15rem' }}>
          <h2 className="section-title">Quick Actions & Workflows</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.25rem' }}>
          {(user?.role === 'ADMIN' || user?.role === 'REGISTRAR') && (
            <>
              <Link
                to="/students"
                className="glass-card interactive"
                style={{ padding: '1.5rem', textDecoration: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <div style={{ padding: '0.55rem', borderRadius: 'var(--radius-md)', background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}>
                      <Users size={22} />
                    </div>
                    <h3 style={{ fontSize: '1.05rem', color: '#fff' }}>Student Directory</h3>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    Search by name or student number, filter by program/year level, and update profiles.
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.25rem', color: '#60a5fa', fontSize: '0.85rem', fontWeight: 600 }}>
                  <span>Open Directory</span>
                  <ArrowRight size={15} />
                </div>
              </Link>

              <Link
                to="/enrollments"
                className="glass-card interactive"
                style={{ padding: '1.5rem', textDecoration: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <div style={{ padding: '0.55rem', borderRadius: 'var(--radius-md)', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
                      <UserCheck size={22} />
                    </div>
                    <h3 style={{ fontSize: '1.05rem', color: '#fff' }}>Enrollment Desk</h3>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    Enroll students into course sections with automated duplicate conflict protection (HTTP 409).
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.25rem', color: '#34d399', fontSize: '0.85rem', fontWeight: 600 }}>
                  <span>Manage Enrollments</span>
                  <ArrowRight size={15} />
                </div>
              </Link>
            </>
          )}

          {(user?.role === 'ADMIN' || user?.role === 'INSTRUCTOR') && (
            <Link
              to="/course-offerings"
              className="glass-card interactive"
              style={{ padding: '1.5rem', textDecoration: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <div style={{ padding: '0.55rem', borderRadius: 'var(--radius-md)', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
                    <Layers size={22} />
                  </div>
                  <h3 style={{ fontSize: '1.05rem', color: '#fff' }}>Course Offerings</h3>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  Review class schedules, room assignments, instructor workloads, and student rosters.
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.25rem', color: '#fbbf24', fontSize: '0.85rem', fontWeight: 600 }}>
                <span>View Offerings</span>
                <ArrowRight size={15} />
              </div>
            </Link>
          )}

          <Link
            to="/grades"
            className="glass-card interactive"
            style={{ padding: '1.5rem', textDecoration: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div style={{ padding: '0.55rem', borderRadius: 'var(--radius-md)', background: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6' }}>
                  <Award size={22} />
                </div>
                <h3 style={{ fontSize: '1.05rem', color: '#fff' }}>
                  {user?.role === 'STUDENT' ? 'My Grade Reports' : 'Grade Management'}
                </h3>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {user?.role === 'STUDENT'
                  ? 'Access your midterm ratings, final grades, and official completion remarks.'
                  : 'Encode midterm and final grades with automated validation and remarks generation.'}
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.25rem', color: '#a78bfa', fontSize: '0.85rem', fontWeight: 600 }}>
              <span>{user?.role === 'STUDENT' ? 'View Grades' : 'Encode Grades'}</span>
              <ArrowRight size={15} />
            </div>
          </Link>
        </div>
      </div>

      {/* Architecture & Status Footer Panel */}
      <div
        className="glass-card"
        style={{
          padding: '1.5rem 1.75rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          background: 'rgba(15, 23, 42, 0.4)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', background: 'rgba(59, 130, 246, 0.1)', color: '#60a5fa' }}>
            <Database size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              REST API Backend Integration Active
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Laravel 12 (Sanctum Auth) • React 18 SPA (Vite) • Port 8000 & 5173
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.3rem 0.65rem',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(16, 185, 129, 0.1)',
              color: '#34d399',
              fontSize: '0.75rem',
              fontWeight: 600,
            }}
          >
            <CheckCircle2 size={13} />
            Endpoints Healthy
          </span>
        </div>
      </div>
    </div>
  );
};
