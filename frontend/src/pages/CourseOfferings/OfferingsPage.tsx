import React, { useState, useEffect, useCallback } from 'react';
import { offeringsApi } from '../../api/offerings';
import { coursesApi } from '../../api/courses';
import { termsApi } from '../../api/terms';
import { CourseOffering, Course, AcademicTerm, Student, OfferingStatus } from '../../types';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import { getStatusBadge, formatStudentName } from '../../utils/formatters';
import { Layers, Plus, Edit2, Trash2, Users, Loader2, RefreshCw } from 'lucide-react';
import { Spinner } from '../../components/Common/Spinner';
import { EmptyState } from '../../components/Common/EmptyState';
import { Modal } from '../../components/Common/Modal';
import { ConfirmDialog } from '../../components/Common/ConfirmDialog';
import { FormField } from '../../components/Forms/FormField';
import { SelectField } from '../../components/Forms/SelectField';
import { Pagination } from '../../components/Common/Pagination';

export const OfferingsPage: React.FC = () => {
  const toast = useToast();
  const [offerings, setOfferings] = useState<CourseOffering[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [terms, setTerms] = useState<AcademicTerm[]>([]);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 15 });

  const [courseFilter, setCourseFilter] = useState('');
  const [termFilter, setTermFilter] = useState('');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedOffering, setSelectedOffering] = useState<CourseOffering | null>(null);

  // Students Drawer Modal
  const [isStudentsModalOpen, setIsStudentsModalOpen] = useState(false);
  const [enrolledStudents, setEnrolledStudents] = useState<Student[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);

  // Form
  const [formData, setFormData] = useState<Partial<CourseOffering>>({
    course_id: 1,
    academic_term_id: 1,
    instructor_id: 3, // Instructor user ID default
    section: 'BSIT-3A',
    schedule: 'MWF 9:00 AM - 10:30 AM',
    room: 'CL-302',
    capacity: 40,
    status: 'OPEN',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});

  // Lookups
  useEffect(() => {
    const fetchLookups = async () => {
      try {
        const [coursesRes, termsRes] = await Promise.all([
          coursesApi.getAll({ per_page: 100 }),
          termsApi.getAll({ per_page: 100 }),
        ]);
        setCourses(coursesRes.data);
        setTerms(termsRes.data);
      } catch {
        // Handled silently
      }
    };
    fetchLookups();
  }, []);

  const loadOfferings = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await offeringsApi.getAll({
        course_id: courseFilter,
        academic_term_id: termFilter,
        page,
        per_page: 15,
      });
      setOfferings(res.data);
      setPagination({
        current_page: res.current_page,
        last_page: res.last_page,
        total: res.total,
        per_page: res.per_page,
      });
    } catch (err) {
      toast.error('Failed to load offerings', getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [courseFilter, termFilter, page, toast]);

  useEffect(() => {
    loadOfferings();
  }, [loadOfferings]);

  const handleOpenCreate = () => {
    setFormData({
      course_id: courses[0]?.id || 1,
      academic_term_id: terms[0]?.id || 1,
      instructor_id: 3,
      section: 'IT-301',
      schedule: 'TTH 1:00 PM - 2:30 PM',
      room: 'Room 402',
      capacity: 35,
      status: 'OPEN',
    });
    setFormErrors({});
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (offering: CourseOffering) => {
    setSelectedOffering(offering);
    setFormData({
      course_id: offering.course_id,
      academic_term_id: offering.academic_term_id,
      instructor_id: offering.instructor_id,
      section: offering.section,
      schedule: offering.schedule || '',
      room: offering.room || '',
      capacity: offering.capacity || 30,
      status: offering.status,
    });
    setFormErrors({});
    setIsEditOpen(true);
  };

  const handleOpenDelete = (offering: CourseOffering) => {
    setSelectedOffering(offering);
    setIsDeleteOpen(true);
  };

  const handleViewStudents = async (offering: CourseOffering) => {
    setSelectedOffering(offering);
    setIsStudentsModalOpen(true);
    setIsLoadingStudents(true);
    try {
      const students = await offeringsApi.getEnrolledStudents(offering.id);
      setEnrolledStudents(students);
    } catch (err) {
      toast.error('Failed to load enrolled roster', getApiErrorMessage(err));
    } finally {
      setIsLoadingStudents(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormErrors({});
    try {
      await offeringsApi.create(formData);
      toast.success('Offering Created', `Offering for section ${formData.section} created.`);
      setIsCreateOpen(false);
      loadOfferings();
    } catch (err) {
      const val = getValidationErrors(err);
      if (val) setFormErrors(val);
      toast.error('Creation failed', getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOffering) return;
    setIsSubmitting(true);
    setFormErrors({});
    try {
      await offeringsApi.update(selectedOffering.id, formData);
      toast.success('Offering Updated', `Offering section ${formData.section} updated.`);
      setIsEditOpen(false);
      loadOfferings();
    } catch (err) {
      const val = getValidationErrors(err);
      if (val) setFormErrors(val);
      toast.error('Update failed', getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedOffering) return;
    setIsSubmitting(true);
    try {
      await offeringsApi.delete(selectedOffering.id);
      toast.success('Offering Deleted', `Offering deleted.`);
      setIsDeleteOpen(false);
      loadOfferings();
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
            <Layers size={26} color="#f59e0b" />
            <span>Course Offerings</span>
          </h1>
          <p className="page-subtitle">Assigned sections, instructors, room schedules, and rosters</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary">
          <Plus size={18} />
          <span>New Offering</span>
        </button>
      </div>

      {/* Filter */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Filter by Course</label>
            <select
              className="form-select"
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.course_code} - {c.course_title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Filter by Term</label>
            <select
              className="form-select"
              value={termFilter}
              onChange={(e) => {
                setTermFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Academic Terms</option>
              {terms.map((t) => (
                <option key={t.id} value={t.id}>
                  AY {t.academic_year} ({t.semester})
                </option>
              ))}
            </select>
          </div>

          <div>
            <button
              className="btn btn-secondary"
              style={{ width: '100%' }}
              onClick={() => {
                setCourseFilter('');
                setTermFilter('');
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
          <Spinner message="Loading course offerings..." />
        ) : offerings.length === 0 ? (
          <EmptyState
            title="No course offerings found"
            action={
              <button onClick={handleOpenCreate} className="btn btn-primary btn-sm">
                <Plus size={16} />
                <span>Create Offering</span>
              </button>
            }
          />
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Course Code & Title</th>
                    <th>Section</th>
                    <th>Term</th>
                    <th>Instructor</th>
                    <th>Schedule & Room</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {offerings.map((off) => (
                    <tr key={off.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: '#38bdf8' }}>{off.course?.course_code}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{off.course?.course_title}</div>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600, padding: '0.2rem 0.5rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: 'var(--radius-sm)' }}>
                          {off.section}
                        </span>
                      </td>
                      <td>
                        AY {off.academic_term?.academic_year || off.academicTerm?.academic_year} ({off.academic_term?.semester || off.academicTerm?.semester})
                      </td>
                      <td>
                        <span style={{ fontSize: '0.85rem' }}>{off.instructor?.name || 'Assigned Staff'}</span>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.85rem' }}>{off.schedule || 'TBA'}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{off.room || 'No Room'}</div>
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadge(off.status).bg}`}>{off.status}</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                          <button
                            onClick={() => handleViewStudents(off)}
                            className="btn btn-secondary btn-sm"
                            title="View Enrolled Students"
                            style={{ color: '#34d399' }}
                          >
                            <Users size={14} />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(off)}
                            className="btn btn-secondary btn-sm"
                            title="Edit"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleOpenDelete(off)}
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
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Course Offering">
        <form onSubmit={handleCreateSubmit}>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <SelectField
                label="Course"
                name="course_id"
                required
                value={formData.course_id || ''}
                onChange={(e) => setFormData({ ...formData, course_id: Number(e.target.value) })}
                options={courses.map((c) => ({ value: c.id, label: `${c.course_code} - ${c.course_title}` }))}
                errors={formErrors.course_id}
              />

              <SelectField
                label="Academic Term"
                name="academic_term_id"
                required
                value={formData.academic_term_id || ''}
                onChange={(e) => setFormData({ ...formData, academic_term_id: Number(e.target.value) })}
                options={terms.map((t) => ({ value: t.id, label: `AY ${t.academic_year} (${t.semester})` }))}
                errors={formErrors.academic_term_id}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Section"
                name="section"
                required
                placeholder="e.g. BSIT-3A"
                value={formData.section || ''}
                onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                errors={formErrors.section}
              />

              <FormField
                label="Max Capacity"
                name="capacity"
                type="number"
                min="1"
                value={formData.capacity || 40}
                onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
                errors={formErrors.capacity}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Schedule"
                name="schedule"
                placeholder="e.g. MWF 9:00 AM - 10:30 AM"
                value={formData.schedule || ''}
                onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                errors={formErrors.schedule}
              />

              <FormField
                label="Room"
                name="room"
                placeholder="e.g. CL-204"
                value={formData.room || ''}
                onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                errors={formErrors.room}
              />
            </div>

            <SelectField
              label="Status"
              name="status"
              required
              value={formData.status || 'OPEN'}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as OfferingStatus })}
              options={[
                { value: 'OPEN', label: 'OPEN' },
                { value: 'CLOSED', label: 'CLOSED' },
                { value: 'DRAFT', label: 'DRAFT' },
              ]}
              errors={formErrors.status}
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              <span>Create Offering</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title={`Edit Offering: ${selectedOffering?.section}`}>
        <form onSubmit={handleEditSubmit}>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <SelectField
                label="Course"
                name="course_id"
                required
                value={formData.course_id || ''}
                onChange={(e) => setFormData({ ...formData, course_id: Number(e.target.value) })}
                options={courses.map((c) => ({ value: c.id, label: `${c.course_code} - ${c.course_title}` }))}
                errors={formErrors.course_id}
              />

              <SelectField
                label="Academic Term"
                name="academic_term_id"
                required
                value={formData.academic_term_id || ''}
                onChange={(e) => setFormData({ ...formData, academic_term_id: Number(e.target.value) })}
                options={terms.map((t) => ({ value: t.id, label: `AY ${t.academic_year} (${t.semester})` }))}
                errors={formErrors.academic_term_id}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Section"
                name="section"
                required
                value={formData.section || ''}
                onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                errors={formErrors.section}
              />

              <FormField
                label="Max Capacity"
                name="capacity"
                type="number"
                min="1"
                value={formData.capacity || 40}
                onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
                errors={formErrors.capacity}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Schedule"
                name="schedule"
                value={formData.schedule || ''}
                onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                errors={formErrors.schedule}
              />

              <FormField
                label="Room"
                name="room"
                value={formData.room || ''}
                onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                errors={formErrors.room}
              />
            </div>

            <SelectField
              label="Status"
              name="status"
              required
              value={formData.status || 'OPEN'}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as OfferingStatus })}
              options={[
                { value: 'OPEN', label: 'OPEN' },
                { value: 'CLOSED', label: 'CLOSED' },
                { value: 'DRAFT', label: 'DRAFT' },
              ]}
              errors={formErrors.status}
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setIsEditOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              <span>Save Changes</span>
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
        title="Delete Course Offering"
        message={`Are you sure you want to delete offering for ${selectedOffering?.section}? All enrolled records will be affected.`}
      />

      {/* Enrolled Students Modal */}
      <Modal
        isOpen={isStudentsModalOpen}
        onClose={() => setIsStudentsModalOpen(false)}
        title={`Enrolled Students: ${selectedOffering?.section}`}
        maxWidth="650px"
      >
        <div className="modal-body">
          {isLoadingStudents ? (
            <Spinner message="Loading enrolled students roster..." />
          ) : enrolledStudents.length === 0 ? (
            <EmptyState
              title="No students enrolled yet"
              description="No students are currently registered in this course offering section."
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student Number</th>
                    <th>Student Name</th>
                    <th>Year Level</th>
                    <th>Email</th>
                  </tr>
                </thead>
                <tbody>
                  {enrolledStudents.map((s) => (
                    <tr key={s.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', color: '#60a5fa', fontWeight: 600 }}>
                        {s.student_number}
                      </td>
                      <td style={{ fontWeight: 600 }}>{formatStudentName(s)}</td>
                      <td>Year {s.year_level}</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{s.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setIsStudentsModalOpen(false)}>
            Close Roster
          </button>
        </div>
      </Modal>
    </div>
  );
};
