import React, { useState, useEffect, useCallback } from 'react';
import { coursesApi } from '../../api/courses';
import { Course } from '../../types';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import { getStatusBadge } from '../../utils/formatters';
import { BookOpen, Plus, Search, Edit2, Trash2, Loader2, RefreshCw } from 'lucide-react';
import { Spinner } from '../../components/Common/Spinner';
import { EmptyState } from '../../components/Common/EmptyState';
import { Modal } from '../../components/Common/Modal';
import { ConfirmDialog } from '../../components/Common/ConfirmDialog';
import { FormField } from '../../components/Forms/FormField';
import { SelectField } from '../../components/Forms/SelectField';
import { Pagination } from '../../components/Common/Pagination';

export const CoursesPage: React.FC = () => {
  const toast = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 15 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // Form
  const [formData, setFormData] = useState<Partial<Course>>({
    course_code: '',
    course_title: '',
    description: '',
    units: 3,
    status: 'ACTIVE',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});

  const loadCourses = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await coursesApi.getAll({ search, status, page, per_page: 15 });
      setCourses(res.data);
      setPagination({
        current_page: res.current_page,
        last_page: res.last_page,
        total: res.total,
        per_page: res.per_page,
      });
    } catch (err) {
      toast.error('Failed to load courses', getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [search, status, page, toast]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const handleOpenCreate = () => {
    setFormData({ course_code: '', course_title: '', description: '', units: 3, status: 'ACTIVE' });
    setFormErrors({});
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (course: Course) => {
    setSelectedCourse(course);
    setFormData({
      course_code: course.course_code,
      course_title: course.course_title,
      description: course.description || '',
      units: course.units,
      status: course.status,
    });
    setFormErrors({});
    setIsEditOpen(true);
  };

  const handleOpenDelete = (course: Course) => {
    setSelectedCourse(course);
    setIsDeleteOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormErrors({});
    try {
      await coursesApi.create(formData);
      toast.success('Course Created', `Course ${formData.course_code} has been created.`);
      setIsCreateOpen(false);
      loadCourses();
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
    if (!selectedCourse) return;
    setIsSubmitting(true);
    setFormErrors({});
    try {
      await coursesApi.update(selectedCourse.id, formData);
      toast.success('Course Updated', `Course ${formData.course_code} updated.`);
      setIsEditOpen(false);
      loadCourses();
    } catch (err) {
      const val = getValidationErrors(err);
      if (val) setFormErrors(val);
      toast.error('Update failed', getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedCourse) return;
    setIsSubmitting(true);
    try {
      await coursesApi.delete(selectedCourse.id);
      toast.success('Course Deleted', `Course ${selectedCourse.course_code} deleted.`);
      setIsDeleteOpen(false);
      loadCourses();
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
            <BookOpen size={26} color="#06b6d4" />
            <span>Courses Catalog</span>
          </h1>
          <p className="page-subtitle">Curricular subjects, units weighting, and course metadata</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary">
          <Plus size={18} />
          <span>New Course</span>
        </button>
      </div>

      {/* Filter */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Search Courses</label>
            <input
              type="text"
              className="form-input"
              placeholder="Search code or title..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>

          <div>
            <button
              className="btn btn-secondary"
              style={{ width: '100%' }}
              onClick={() => {
                setSearch('');
                setStatus('');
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
          <Spinner message="Loading courses..." />
        ) : courses.length === 0 ? (
          <EmptyState
            title="No courses found"
            action={
              <button onClick={handleOpenCreate} className="btn btn-primary btn-sm">
                <Plus size={16} />
                <span>Create Course</span>
              </button>
            }
          />
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Course Code</th>
                    <th>Course Title</th>
                    <th>Units</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#38bdf8' }}>
                          {c.course_code}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{c.course_title}</td>
                      <td>
                        <span style={{ fontWeight: 700, padding: '0.2rem 0.5rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: 'var(--radius-sm)', color: '#60a5fa' }}>
                          {c.units} {c.units === 1 ? 'Unit' : 'Units'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        {c.description || '—'}
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadge(c.status).bg}`}>
                          {c.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                          <button
                            onClick={() => handleOpenEdit(c)}
                            className="btn btn-secondary btn-sm"
                            title="Edit"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleOpenDelete(c)}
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
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Course">
        <form onSubmit={handleCreateSubmit}>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Course Code"
                name="course_code"
                required
                placeholder="e.g. IT-101, CS-201"
                value={formData.course_code || ''}
                onChange={(e) => setFormData({ ...formData, course_code: e.target.value })}
                errors={formErrors.course_code}
              />

              <FormField
                label="Units"
                name="units"
                type="number"
                min="1"
                max="10"
                required
                value={formData.units || 3}
                onChange={(e) => setFormData({ ...formData, units: Number(e.target.value) })}
                errors={formErrors.units}
              />
            </div>

            <FormField
              label="Course Title"
              name="course_title"
              required
              placeholder="e.g. Introduction to Web Development"
              value={formData.course_title || ''}
              onChange={(e) => setFormData({ ...formData, course_title: e.target.value })}
              errors={formErrors.course_title}
            />

            <SelectField
              label="Status"
              name="status"
              required
              value={formData.status || 'ACTIVE'}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              options={[
                { value: 'ACTIVE', label: 'ACTIVE' },
                { value: 'INACTIVE', label: 'INACTIVE' },
              ]}
              errors={formErrors.status}
            />

            <FormField
              label="Description / Syllabus Outline"
              name="description"
              isTextArea
              rows={3}
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              errors={formErrors.description}
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              <span>Create Course</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title={`Edit Course: ${selectedCourse?.course_code}`}>
        <form onSubmit={handleEditSubmit}>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Course Code"
                name="course_code"
                required
                value={formData.course_code || ''}
                onChange={(e) => setFormData({ ...formData, course_code: e.target.value })}
                errors={formErrors.course_code}
              />

              <FormField
                label="Units"
                name="units"
                type="number"
                min="1"
                max="10"
                required
                value={formData.units || 3}
                onChange={(e) => setFormData({ ...formData, units: Number(e.target.value) })}
                errors={formErrors.units}
              />
            </div>

            <FormField
              label="Course Title"
              name="course_title"
              required
              value={formData.course_title || ''}
              onChange={(e) => setFormData({ ...formData, course_title: e.target.value })}
              errors={formErrors.course_title}
            />

            <SelectField
              label="Status"
              name="status"
              required
              value={formData.status || 'ACTIVE'}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              options={[
                { value: 'ACTIVE', label: 'ACTIVE' },
                { value: 'INACTIVE', label: 'INACTIVE' },
              ]}
              errors={formErrors.status}
            />

            <FormField
              label="Description"
              name="description"
              isTextArea
              rows={3}
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              errors={formErrors.description}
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
        title="Delete Course"
        message={`Are you sure you want to delete ${selectedCourse?.course_code} - ${selectedCourse?.course_title}?`}
      />
    </div>
  );
};
