import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { studentsApi } from '../../api/students';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage } from '../../api/client';
import { AcademicRecordData, Student } from '../../types';
import { formatStudentName, calculateGPA, getStatusBadge } from '../../utils/formatters';
import { FileSpreadsheet, GraduationCap, Printer, RefreshCw, UserCheck } from 'lucide-react';
import { Spinner } from '../../components/Common/Spinner';
import { EmptyState } from '../../components/Common/EmptyState';

export const AcademicRecordPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [studentId, setStudentId] = useState<string>(() => {
    return searchParams.get('student_id') || (user?.role === 'STUDENT' ? String(user.id) : '');
  });

  const [students, setStudents] = useState<Student[]>([]);
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [record, setRecord] = useState<AcademicRecordData>({});
  const [isLoading, setIsLoading] = useState(true);

  // Load student options for staff
  useEffect(() => {
    if (user?.role !== 'STUDENT') {
      const fetchStudents = async () => {
        try {
          const res = await studentsApi.getAll({ per_page: 100 });
          setStudents(res.items);
          if (!studentId && res.items.length > 0) {
            setStudentId(String(res.items[0].id));
          }
        } catch {
          // Handled silently
        }
      };
      fetchStudents();
    }
  }, [user, studentId]);

  const loadRecord = useCallback(async () => {
    const targetId = studentId || (user?.role === 'STUDENT' ? String(user.id) : '');
    if (!targetId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const [recordData, studentData] = await Promise.allSettled([
        studentsApi.getAcademicRecord(targetId),
        studentsApi.getById(targetId),
      ]);

      if (recordData.status === 'fulfilled') {
        setRecord(recordData.value);
      }
      if (studentData.status === 'fulfilled') {
        setCurrentStudent(studentData.value);
      }
    } catch (err) {
      toast.error('Failed to load academic record', getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [studentId, user, toast]);

  useEffect(() => {
    loadRecord();
  }, [loadRecord]);

  const handleStudentChange = (newId: string) => {
    setStudentId(newId);
    setSearchParams({ student_id: newId });
  };

  const handlePrint = () => {
    window.print();
  };

  const termKeys = Object.keys(record);

  // Calculate overall cumulative GPA & total earned units
  const allGradesList = termKeys.flatMap((term) =>
    (record[term] || []).map((item) => ({
      final_grade: item.grade?.final_grade,
      units: item.course?.units || 3,
    }))
  );
  const cumulativeGPA = calculateGPA(allGradesList);
  const totalEarnedUnits = termKeys.reduce((sum, term) => {
    return (
      sum +
      (record[term] || []).reduce((tSum, item) => {
        const isPassed = item.grade?.remarks === 'PASSED' || item.grade?.remarks === 'EXCELLENT' || (Number(item.grade?.final_grade) >= 75);
        return tSum + (isPassed ? (item.course?.units || 3) : 0);
      }, 0)
    );
  }, 0);

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">
            <FileSpreadsheet size={26} color="#a78bfa" />
            <span>Official Academic Record (Transcript)</span>
          </h1>
          <p className="page-subtitle">
            Aggregated academic history grouped by term from <code style={{ fontFamily: 'var(--font-mono)' }}>GET /api/v1/students/&#123;id&#125;/academic-record</code>
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {user?.role !== 'STUDENT' && (
            <select
              className="form-select"
              style={{ width: '260px' }}
              value={studentId}
              onChange={(e) => handleStudentChange(e.target.value)}
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.student_number} - {formatStudentName(s)}
                </option>
              ))}
            </select>
          )}

          <button onClick={handlePrint} className="btn btn-secondary">
            <Printer size={16} />
            <span>Print Transcript</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <Spinner message="Retrieving aggregate academic records..." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Student Header Card */}
          {currentStudent && (
            <div className="glass-card" style={{ padding: '1.75rem', borderLeft: '4px solid #8b5cf6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
                    Student Information
                  </div>
                  <h2 style={{ fontSize: '1.4rem', color: '#fff', marginTop: '0.25rem' }}>
                    {formatStudentName(currentStudent)}
                  </h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: '#60a5fa' }}>
                      ID: {currentStudent.student_number}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>•</span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      Program: {currentStudent.program?.name || currentStudent.program?.code || 'Degree Program'}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>•</span>
                    <span style={{ color: 'var(--text-secondary)' }}>Year Level: {currentStudent.year_level}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1.5rem', textAlign: 'right' }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Cumulative GPA
                    </div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#34d399', fontFamily: 'var(--font-mono)' }}>
                      {cumulativeGPA}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Units Earned
                    </div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#60a5fa', fontFamily: 'var(--font-mono)' }}>
                      {totalEarnedUnits}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Grouped Terms */}
          {termKeys.length === 0 ? (
            <EmptyState
              title="No academic history found"
              description="This student does not have any recorded course enrollments or completed terms."
            />
          ) : (
            termKeys.map((termKey) => {
              const items = record[termKey] || [];
              const termUnits = items.reduce((acc, it) => acc + (it.course?.units || 3), 0);
              const termGPA = calculateGPA(
                items.map((it) => ({
                  final_grade: it.grade?.final_grade,
                  units: it.course?.units || 3,
                }))
              );

              return (
                <div key={termKey} className="glass-card" style={{ overflow: 'hidden' }}>
                  <div
                    className="glass-header"
                    style={{
                      background: 'rgba(255, 255, 255, 0.02)',
                    }}
                  >
                    <div>
                      <h3 style={{ fontSize: '1.1rem', color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span>Academic Term: {termKey}</span>
                      </h3>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {items.length} Enrolled {items.length === 1 ? 'Subject' : 'Subjects'} • {termUnits} Total Units
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem' }}>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>Term Average: </span>
                        <strong style={{ fontFamily: 'var(--font-mono)', color: '#34d399', fontSize: '0.95rem' }}>
                          {termGPA}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Course Code</th>
                          <th>Course Title</th>
                          <th>Units</th>
                          <th>Midterm Grade</th>
                          <th>Final Grade</th>
                          <th>Remarks</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((it, idx) => {
                          const remarks = it.grade?.remarks || (it.grade?.final_grade && Number(it.grade?.final_grade) >= 75 ? 'PASSED' : 'ENROLLED');
                          const isPassed = remarks === 'PASSED' || remarks === 'EXCELLENT' || remarks === 'SATISFACTORY';
                          return (
                            <tr key={idx}>
                              <td>
                                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#38bdf8' }}>
                                  {it.course?.course_code}
                                </span>
                              </td>
                              <td style={{ fontWeight: 500 }}>{it.course?.course_title}</td>
                              <td>{it.course?.units || 3}</td>
                              <td style={{ fontFamily: 'var(--font-mono)' }}>
                                {it.grade?.midterm_grade !== null && it.grade?.midterm_grade !== undefined ? it.grade.midterm_grade : '—'}
                              </td>
                              <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: isPassed ? '#34d399' : '#f87171' }}>
                                {it.grade?.final_grade !== null && it.grade?.final_grade !== undefined ? it.grade.final_grade : '—'}
                              </td>
                              <td>
                                <span className={`badge ${isPassed ? 'badge-success' : 'badge-neutral'}`}>
                                  {remarks}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
