import React, { useState, useEffect, useCallback } from 'react';
import { enrollmentsApi } from '../../api/enrollments';
import { studentsApi } from '../../api/students';
import { offeringsApi } from '../../api/offerings';
import { Enrollment, Student, CourseOffering, EnrollmentStatus } from '../../types';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import { formatDate, formatStudentName, getStatusBadge } from '../../utils/formatters';
import { UserCheck, Plus, Trash2, Edit2, Loader2, RefreshCw } from 'lucide-react';
import { Spinner } from '../../components/Common/Spinner';
import { EmptyState } from '../../components/Common/EmptyState';
import { Modal } from '../../components/Common/Modal';
import { ConfirmDialog } from '../../components/Common/ConfirmDialog';
import { FormField } from '../../components/Forms/FormField';
import { SelectField } from '../../components/Forms/SelectField';
import { Pagination } from '../../components/Common/Pagination';

export const EnrollmentsPage: React.FC = () => {
  const toast = useToast();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [offerings, setOfferings] = useState<CourseOffering[]>([]);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 15 });

  const [studentFilter, setStudentFilter] = useState('');
  const [offeringFilter, setOfferingFilter] = useState('');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedEnrollment, setSelectedEnrollment] = useState<Enrollment | null>(null);

  // Form State
  const [formData, setFormData] = useState<{
    student_id: number | string;
    course_offering_id: number | string;
    enrollment_date: string;
    status: EnrollmentStatus;
  }>({
    student_id: '',
    course_offering_id: '',
    enrollment_date: new Date().toISOString().split('T')[0],
    status: 'ENROLLED',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});
  const [conflictMessage, setConflictMessage] = useState<string | null>(null);

  // Lookups
  useEffect(() => {
    const fetchLookups = async () => {
      try {
        const [studentsRes, offeringsRes] = await Promise.all([
          studentsApi.getAll({ per_page: 100 }),
          offeringsApi.getAll({ per_page: 100 }),
        ]);
        setStudents(studentsRes.items);
        setOfferings(offeringsRes.data);
      } catch {
        // Handled silently
      }
    };
    fetchLookups();
  }, []);

  const loadEnrollments = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await enrollmentsApi.getAll({
        student_id: studentFilter,
        course_offering_id: offeringFilter,
        page,
        per_page: 15,
      });
      setEnrollments(res.data);
      setPagination({
        current_page: res.current_page,
        last_page: res.last_page,
        total: res.total,
        per_page: res.per_page,
      });
    } catch (err) {
      toast.error('Failed to load enrollments', getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [studentFilter, offeringFilter, page, toast]);

  useEffect(() => {
    loadEnrollments();
  }, [loadEnrollments]);

  const handleOpenCreate = () => {
    setFormData({
      student_id: students[0]?.id || '',
      course_offering_id: offerings[0]?.id || '',
      enrollment_date: new Date().toISOString().split('T')[0],
      status: 'ENROLLED',
    });
    setFormErrors({});
    setConflictMessage(null);
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (enr: Enrollment) => {
    setSelectedEnrollment(enr);
    setFormData({
      student_id: enr.student_id,
      course_offering_id: enr.course_offering_id,
      enrollment_date: enr.enrollment_date,
      status: enr.status,
    });
    setFormErrors({});
    setConflictMessage(null);
    setIsEditOpen(true);
  };

  const handleOpenDelete = (enr: Enrollment) => {
    setSelectedEnrollment(enr);
    setIsDeleteOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormErrors({});
    setConflictMessage(null);

    try {
      await enrollmentsApi.create(formData);
      toast.success('Enrollment Created', 'Student has been registered into the course offering.');
      setIsCreateOpen(false);
      loadEnrollments();
    } catch (err: any) {
      const val = getValidationErrors(err);
      if (val) setFormErrors(val);

      if (err.response?.status === 409) {
        setConflictMessage(err.response?.data?.message || 'Duplicate enrollment is not allowed for the same student and offering.');
        toast.warning('Duplicate Enrollment Conflict (409)', 'This student is already enrolled in this course offering.');
      } else {
        toast.error('Enrollment Failed', getApiErrorMessage(err));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnrollment) return;
    setIsSubmitting(true);
    setFormErrors({});
    try {
      await enrollmentsApi.update(selectedEnrollment.id, {
        status: formData.status,
        enrollment_date: formData.enrollment_date,
      });
      toast.success('Enrollment Updated', 'Registration status updated successfully.');
      setIsEditOpen(false);
      loadEnrollments();
    } catch (err) {
      const val = getValidationErrors(err);
      if (val) setFormErrors(val);
      toast.error('Update failed', getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedEnrollment) return;
    setIsSubmitting(true);
    try {
      await enrollmentsApi.delete(selectedEnrollment.id);
      toast.success('Enrollment Deleted', 'Student enrollment record removed.');
      setIsDeleteOpen(false);
      loadEnrollments();
    } catch (err) {
      toast.error('Deletion failed', getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">
            <UserCheck size={26} color="#10b981" />
            <span>Enrollments Management</span>
          </h1>
          <p className="page-subtitle">Student registration in course offerings with conflict detection</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary">
          <Plus size={18} />
          <span>New Enrollment</span>
        </button>
      </div>

      {/* Filter */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Filter by Student</label>
            <select
              className="form-select"
              value={studentFilter}
              onChange={(e) => {
                setStudentFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Students</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.student_number} - {formatStudentName(s)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Filter by Course Section</label>
            <select
              className="form-select"
              value={offeringFilter}
              onChange={(e) => {
                setOfferingFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Sections</option>
              {offerings.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.course?.course_code} - {o.section}
                </option>
              ))}
            </select>
          </div>

          <div>
            <button
              className="btn btn-secondary"
              style={{ width: '100%' }}
              onClick={() => {
                setStudentFilter('');
                setOfferingFilter('');
                setPage(1);
              }}
            >
              <RefreshCw size={16} />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {isLoading ? (
          <Spinner message="Loading enrollments from backend..." />
        ) : enrollments.length === 0 ? (
          <EmptyState
            title="No enrollments recorded"
            description="Register students into sections to populate enrollment records."
            action={
              <button onClick={handleOpenCreate} className="btn btn-primary btn-sm">
                <Plus size={16} />
                <span>Enroll Student</span>
              </button>
            }
          />
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course & Section</th>
                    <th>Academic Term</th>
                    <th>Enrollment Date</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {enrollments.map((enr) => (
                    <tr key={enr.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{formatStudentName(enr.student)}</div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: '#60a5fa' }}>
                          {enr.student?.student_number}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: '#38bdf8' }}>
                          {enr.course_offering?.course?.course_code || enr.courseOffering?.course?.course_code}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          Sec: {enr.course_offering?.section || enr.courseOffering?.section}
                        </div>
                      </td>
                      <td>
                        AY {enr.course_offering?.academic_term?.academic_year || enr.courseOffering?.academicTerm?.academic_year || 'Current'}
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        {formatDate(enr.enrollment_date)}
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadge(enr.status).bg}`}>{enr.status}</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                          <button
                            onClick={() => handleOpenEdit(enr)}
                            className="btn btn-secondary btn-sm"
                            title="Edit Status"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleOpenDelete(enr)}
                            className="btn btn-ghost btn-sm"
                            title="Delete"
                            style={{ color: '#f87171' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={pagination.current_page}
              lastPage={pagination.last_page}
              total={pagination.total}
              perPage={pagination.per_page}
              onPageChange={(p) => setPage(p)}
            />
          </>
        )}
      </div>

      {/* Create Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Enroll Student into Course Offering">
        <form onSubmit={handleCreateSubmit}>
          <div className="modal-body">
            {conflictMessage && (
              <div
                style={{
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#f87171',
                  fontSize: '0.85rem',
                  marginBottom: '1rem',
                }}
              >
                <strong>Conflict (HTTP 409):</strong> {conflictMessage}
              </div>
            )}

            <SelectField
              label="Select Student"
              name="student_id"
              required
              value={formData.student_id}
              onChange={(e) => setFormData({ ...formData, student_id: Number(e.target.value) })}
              options={students.map((s) => ({
                value: s.id,
                label: `${s.student_number} - ${formatStudentName(s)} (${s.program?.code || 'Program'})`,
              }))}
              errors={formErrors.student_id}
            />

            <SelectField
              label="Select Course Offering Section"
              name="course_offering_id"
              required
              value={formData.course_offering_id}
              onChange={(e) => setFormData({ ...formData, course_offering_id: Number(e.target.value) })}
              options={offerings.map((o) => ({
                value: o.id,
                label: `${o.course?.course_code} - Sec: ${o.section} (${o.schedule || 'TBA'})`,
              }))}
              errors={formErrors.course_offering_id}
            />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Enrollment Date"
                name="enrollment_date"
                type="date"
                required
                value={formData.enrollment_date}
                onChange={(e) => setFormData({ ...formData, enrollment_date: e.target.value })}
                errors={formErrors.enrollment_date}
              />

              <SelectField
                label="Initial Status"
                name="status"
                required
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as EnrollmentStatus })}
                options={[
                  { value: 'ENROLLED', label: 'ENROLLED' },
                  { value: 'DROPPED', label: 'DROPPED' },
                  { value: 'WITHDRAWN', label: 'WITHDRAWN' },
                ]}
                errors={formErrors.status}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              <span>Enroll Student</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Update Enrollment Status">
        <form onSubmit={handleEditSubmit}>
          <div className="modal-body">
            <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem' }}>
              <div style={{ fontWeight: 600 }}>{formatStudentName(selectedEnrollment?.student)}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Course: {selectedEnrollment?.course_offering?.course?.course_code || selectedEnrollment?.courseOffering?.course?.course_code} (Sec {selectedEnrollment?.course_offering?.section || selectedEnrollment?.courseOffering?.section})
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Enrollment Date"
                name="enrollment_date"
                type="date"
                required
                value={formData.enrollment_date}
                onChange={(e) => setFormData({ ...formData, enrollment_date: e.target.value })}
                errors={formErrors.enrollment_date}
              />

              <SelectField
                label="Status"
                name="status"
                required
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as EnrollmentStatus })}
                options={[
                  { value: 'ENROLLED', label: 'ENROLLED' },
                  { value: 'DROPPED', label: 'DROPPED' },
                  { value: 'WITHDRAWN', label: 'WITHDRAWN' },
                ]}
                errors={formErrors.status}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setIsEditOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              <span>Update Enrollment</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Dialog */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
        isLoading={isSubmitting}
        title="Delete Enrollment"
        message="Are you sure you want to remove this student from the course offering? Any associated grades will also be removed."
      />
    </div>
  );
};
