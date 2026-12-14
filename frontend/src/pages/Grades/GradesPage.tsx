import React, { useState, useEffect, useCallback } from 'react';
import { gradesApi } from '../../api/grades';
import { enrollmentsApi } from '../../api/enrollments';
import { Grade, Enrollment } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import { formatStudentName } from '../../utils/formatters';
import { Award, Plus, Edit2, Loader2, RefreshCw } from 'lucide-react';
import { Spinner } from '../../components/Common/Spinner';
import { EmptyState } from '../../components/Common/EmptyState';
import { Modal } from '../../components/Common/Modal';
import { FormField } from '../../components/Forms/FormField';
import { SelectField } from '../../components/Forms/SelectField';
import { Pagination } from '../../components/Common/Pagination';

export const GradesPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [grades, setGrades] = useState<Grade[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 15 });
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<Grade | null>(null);

  // Form State
  const [formData, setFormData] = useState<{
    enrollment_id: number | string;
    midterm_grade: number | string;
    final_grade: number | string;
    remarks: string;
  }>({
    enrollment_id: '',
    midterm_grade: 85,
    final_grade: 88,
    remarks: 'PASSED',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});

  const canEditGrades = user?.role === 'ADMIN' || user?.role === 'REGISTRAR' || user?.role === 'INSTRUCTOR';

  // Load Enrollments for encoding dropdown
  useEffect(() => {
    if (canEditGrades) {
      const fetchEnrollments = async () => {
        try {
          const res = await enrollmentsApi.getAll({ per_page: 100 });
          setEnrollments(res.data);
        } catch {
          // Handled silently
        }
      };
      fetchEnrollments();
    }
  }, [canEditGrades]);

  const loadGrades = useCallback(async () => {
    setIsLoading(true);
    try {
      if (user?.role === 'STUDENT') {
        const studentGrades = await gradesApi.getByStudent(user.id);
        setGrades(studentGrades);
        setPagination({ current_page: 1, last_page: 1, total: studentGrades.length, per_page: 50 });
      } else {
        const res = await gradesApi.getAll({ page, per_page: 15 });
        setGrades(res.data);
        setPagination({
          current_page: res.current_page,
          last_page: res.last_page,
          total: res.total,
          per_page: res.per_page,
        });
      }
    } catch (err) {
      toast.error('Failed to load grades', getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [user, page, toast]);

  useEffect(() => {
    loadGrades();
  }, [loadGrades]);

  // Compute suggested remarks
  const computeRemarks = (finalG: number | string): string => {
    const num = Number(finalG);
    if (isNaN(num)) return 'PENDING';
    if (num >= 90) return 'EXCELLENT';
    if (num >= 75) return 'PASSED';
    return 'FAILED';
  };

  const handleOpenCreate = () => {
    setFormData({
      enrollment_id: enrollments[0]?.id || '',
      midterm_grade: 85,
      final_grade: 88,
      remarks: 'PASSED',
    });
    setFormErrors({});
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (grade: Grade) => {
    setSelectedGrade(grade);
    setFormData({
      enrollment_id: grade.enrollment_id,
      midterm_grade: grade.midterm_grade ?? '',
      final_grade: grade.final_grade ?? '',
      remarks: grade.remarks || 'PASSED',
    });
    setFormErrors({});
    setIsEditOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormErrors({});
    try {
      await gradesApi.create(formData);
      toast.success('Grade Encoded', 'Grade record successfully saved.');
      setIsCreateOpen(false);
      loadGrades();
    } catch (err) {
      const val = getValidationErrors(err);
      if (val) setFormErrors(val);
      toast.error('Failed to encode grade', getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGrade) return;
    setIsSubmitting(true);
    setFormErrors({});
    try {
      await gradesApi.update(selectedGrade.id, {
        midterm_grade: formData.midterm_grade ? Number(formData.midterm_grade) : null,
        final_grade: formData.final_grade ? Number(formData.final_grade) : null,
        remarks: formData.remarks,
      });
      toast.success('Grade Updated', 'Student rating updated successfully.');
      setIsEditOpen(false);
      loadGrades();
    } catch (err) {
      const val = getValidationErrors(err);
      if (val) setFormErrors(val);
      toast.error('Failed to update grade', getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">
            <Award size={26} color="#8b5cf6" />
            <span>{user?.role === 'STUDENT' ? 'My Academic Grades' : 'Grade Management'}</span>
          </h1>
          <p className="page-subtitle">
            {user?.role === 'STUDENT'
              ? 'Official course ratings and semester completion remarks'
              : 'Midterm and final grade encoding with rating calculation'}
          </p>
        </div>

        {canEditGrades && (
          <button onClick={handleOpenCreate} className="btn btn-primary">
            <Plus size={18} />
            <span>Encode Grade</span>
          </button>
        )}
      </div>

      {/* Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {isLoading ? (
          <Spinner message="Loading grade records..." />
        ) : grades.length === 0 ? (
          <EmptyState
            title="No grades found"
            description={user?.role === 'STUDENT' ? 'No grades have been submitted for your enrollments yet.' : 'Encode grades for active enrollments.'}
            action={
              canEditGrades ? (
                <button onClick={handleOpenCreate} className="btn btn-primary btn-sm">
                  <Plus size={16} />
                  <span>Encode First Grade</span>
                </button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    {user?.role !== 'STUDENT' && <th>Student</th>}
                    <th>Course Code & Title</th>
                    <th>Section</th>
                    <th>Midterm Rating</th>
                    <th>Final Rating</th>
                    <th>Remarks</th>
                    {canEditGrades && <th style={{ textAlign: 'right' }}>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {grades.map((g) => {
                    const remarks = g.remarks || (g.final_grade && Number(g.final_grade) >= 75 ? 'PASSED' : 'FAILED');
                    const isPassed = remarks === 'PASSED' || remarks === 'EXCELLENT' || remarks === 'SATISFACTORY';
                    return (
                      <tr key={g.id}>
                        {user?.role !== 'STUDENT' && (
                          <td>
                            <div style={{ fontWeight: 600 }}>{formatStudentName(g.enrollment?.student)}</div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: '#60a5fa' }}>
                              {g.enrollment?.student?.student_number}
                            </div>
                          </td>
                        )}
                        <td>
                          <div style={{ fontWeight: 700, color: '#38bdf8' }}>
                            {g.enrollment?.course_offering?.course?.course_code || g.enrollment?.courseOffering?.course?.course_code || 'Course'}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            {g.enrollment?.course_offering?.course?.course_title || g.enrollment?.courseOffering?.course?.course_title}
                          </div>
                        </td>
                        <td>
                          {g.enrollment?.course_offering?.section || g.enrollment?.courseOffering?.section || '—'}
                        </td>
                        <td>
                          <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>
                            {g.midterm_grade !== null && g.midterm_grade !== undefined ? g.midterm_grade : '—'}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', color: isPassed ? '#34d399' : '#f87171' }}>
                            {g.final_grade !== null && g.final_grade !== undefined ? g.final_grade : '—'}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${isPassed ? 'badge-success' : 'badge-danger'}`}>
                            {remarks}
                          </span>
                        </td>
                        {canEditGrades && (
                          <td style={{ textAlign: 'right' }}>
                            <button
                              onClick={() => handleOpenEdit(g)}
                              className="btn btn-secondary btn-sm"
                              title="Update Grade"
                            >
                              <Edit2 size={14} />
                              <span>Update</span>
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {user?.role !== 'STUDENT' && (
              <Pagination
                currentPage={pagination.current_page}
                lastPage={pagination.last_page}
                total={pagination.total}
                perPage={pagination.per_page}
                onPageChange={(p) => setPage(p)}
              />
            )}
          </>
        )}
      </div>

      {/* Create Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Encode Student Grade">
        <form onSubmit={handleCreateSubmit}>
          <div className="modal-body">
            <SelectField
              label="Select Enrollment"
              name="enrollment_id"
              required
              value={formData.enrollment_id}
              onChange={(e) => setFormData({ ...formData, enrollment_id: Number(e.target.value) })}
              options={enrollments.map((enr) => ({
                value: enr.id,
                label: `${enr.student?.student_number} - ${formatStudentName(enr.student)} (${enr.course_offering?.course?.course_code || 'Course'})`,
              }))}
              errors={formErrors.enrollment_id}
            />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Midterm Grade (0 - 100)"
                name="midterm_grade"
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={formData.midterm_grade}
                onChange={(e) => setFormData({ ...formData, midterm_grade: e.target.value })}
                errors={formErrors.midterm_grade}
              />

              <FormField
                label="Final Grade (0 - 100)"
                name="final_grade"
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={formData.final_grade}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData({
                    ...formData,
                    final_grade: val,
                    remarks: computeRemarks(val),
                  });
                }}
                errors={formErrors.final_grade}
              />
            </div>

            <SelectField
              label="Remarks"
              name="remarks"
              value={formData.remarks}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              options={[
                { value: 'EXCELLENT', label: 'EXCELLENT (90-100)' },
                { value: 'PASSED', label: 'PASSED (75-89)' },
                { value: 'SATISFACTORY', label: 'SATISFACTORY' },
                { value: 'FAILED', label: 'FAILED (<75)' },
              ]}
              errors={formErrors.remarks}
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              <span>Save Grade</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Update Grade Rating">
        <form onSubmit={handleEditSubmit}>
          <div className="modal-body">
            <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem' }}>
              <div style={{ fontWeight: 600 }}>{formatStudentName(selectedGrade?.enrollment?.student)}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Course: {selectedGrade?.enrollment?.course_offering?.course?.course_code || selectedGrade?.enrollment?.courseOffering?.course?.course_code}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Midterm Grade (0 - 100)"
                name="midterm_grade"
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={formData.midterm_grade}
                onChange={(e) => setFormData({ ...formData, midterm_grade: e.target.value })}
                errors={formErrors.midterm_grade}
              />

              <FormField
                label="Final Grade (0 - 100)"
                name="final_grade"
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={formData.final_grade}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData({
                    ...formData,
                    final_grade: val,
                    remarks: computeRemarks(val),
                  });
                }}
                errors={formErrors.final_grade}
              />
            </div>

            <SelectField
              label="Remarks"
              name="remarks"
              value={formData.remarks}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              options={[
                { value: 'EXCELLENT', label: 'EXCELLENT (90-100)' },
                { value: 'PASSED', label: 'PASSED (75-89)' },
                { value: 'SATISFACTORY', label: 'SATISFACTORY' },
                { value: 'FAILED', label: 'FAILED (<75)' },
              ]}
              errors={formErrors.remarks}
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setIsEditOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              <span>Update Grade</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
