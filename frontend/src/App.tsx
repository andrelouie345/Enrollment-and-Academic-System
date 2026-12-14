import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AppLayout } from './components/Layout/AppLayout';
import { LoginPage } from './pages/Auth/LoginPage';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { StudentsPage } from './pages/Students/StudentsPage';
import { ProgramsPage } from './pages/Programs/ProgramsPage';
import { CoursesPage } from './pages/Courses/CoursesPage';
import { TermsPage } from './pages/AcademicTerms/TermsPage';
import { OfferingsPage } from './pages/CourseOfferings/OfferingsPage';
import { EnrollmentsPage } from './pages/Enrollments/EnrollmentsPage';
import { GradesPage } from './pages/Grades/GradesPage';
import { AcademicRecordPage } from './pages/AcademicRecord/AcademicRecordPage';
import { ProfilePage } from './pages/Profile/ProfilePage';
import { ForbiddenPage } from './pages/Errors/ForbiddenPage';
import { NotFoundPage } from './pages/Errors/NotFoundPage';
import { Spinner } from './components/Common/Spinner';
import { UserRole } from './types';

// Protected Route Guard
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: UserRole[] }> = ({
  children,
  allowedRoles,
}) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spinner message="Verifying session credentials..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/forbidden" replace />;
  }

  return <>{children}</>;
};

// Public Route Guard (prevents logged in user from seeing login page)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spinner message="Checking authentication..." />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Auth Route */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />

            {/* Protected Routes Layout */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />

              {/* Student Management (Admin, Registrar) */}
              <Route
                path="students"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'REGISTRAR']}>
                    <StudentsPage />
                  </ProtectedRoute>
                }
              />

              {/* Academic Programs (Admin, Registrar) */}
              <Route
                path="programs"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'REGISTRAR']}>
                    <ProgramsPage />
                  </ProtectedRoute>
                }
              />

              {/* Courses (Admin, Registrar) */}
              <Route
                path="courses"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'REGISTRAR']}>
                    <CoursesPage />
                  </ProtectedRoute>
                }
              />

              {/* Academic Terms (Admin, Registrar) */}
              <Route
                path="academic-terms"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'REGISTRAR']}>
                    <TermsPage />
                  </ProtectedRoute>
                }
              />

              {/* Course Offerings (Admin, Registrar, Instructor) */}
              <Route
                path="course-offerings"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'REGISTRAR', 'INSTRUCTOR']}>
                    <OfferingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Enrollments (Admin, Registrar) */}
              <Route
                path="enrollments"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'REGISTRAR']}>
                    <EnrollmentsPage />
                  </ProtectedRoute>
                }
              />

              {/* Grades (All roles with role-adapted view) */}
              <Route path="grades" element={<GradesPage />} />

              {/* Academic Record / Transcript */}
              <Route
                path="academic-record"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'REGISTRAR', 'STUDENT']}>
                    <AcademicRecordPage />
                  </ProtectedRoute>
                }
              />

              {/* User Profile */}
              <Route path="profile" element={<ProfilePage />} />

              {/* Errors inside layout */}
              <Route path="forbidden" element={<ForbiddenPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Standalone 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};
