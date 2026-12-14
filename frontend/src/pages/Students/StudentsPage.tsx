import React, { useState, useEffect, useCallback } from 'react';
import { studentsApi, StudentQueryParams } from '../../api/students';
import { programsApi } from '../../api/programs';
import { Student, Program, YearLevel, StudentStatus } from '../../types';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import { formatStudentName, formatDate, getStatusBadge } from '../../utils/formatters';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  FileSpreadsheet,
  Filter,
  ArrowUpDown,
  RefreshCw,
  Loader2,
  X,
  GraduationCap
} from 'lucide-react';
import { Pagination } from '../../components/Common/Pagination';
import { Spinner } from '../../components/Common/Spinner';
import { EmptyState } from '../../components/Common/EmptyState';
import { Modal } from '../../components/Common/Modal';
import { ConfirmDialog } from '../../components/Common/ConfirmDialog';
import { FormField } from '../../components/Forms/FormField';
import { SelectField } from '../../components/Forms/SelectField';
import { Link } from 'react-router-dom';

export const StudentsPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [students, setStudents] = useState<Student[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  });

  const [queryParams, setQueryParams] = useState<StudentQueryParams>({
    search: '',
    program_id: '',
    year_level: '',
    status: '',
    sort: 'created_at',
    direction: 'desc',
    page: 1,
    per_page: 15,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Student>>({
    student_number: '',
    first_name: '',
    middle_name: '',
    last_name: '',
    suffix: '',
    birth_date: '',
    email: '',
    contact_number: '',
    address: '',
    program_id: 1,
    year_level: '1',
    status: 'ACTIVE',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});

  // Fetch Programs lookup
  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const res = await programsApi.getAll({ per_page: 100 });
        setPrograms(res.data);
      } catch {
        // Handled silently
      }
    };
    fetchPrograms();
  }, []);

  // Fetch Students with current query parameters
  const loadStudents = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await studentsApi.getAll(queryParams);
      setStudents(res.items);
      setPagination(res.pagination);
    } catch (err) {
      toast.error('Failed to load students', getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [queryParams, toast]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  // Handle Search & Filter changes
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQueryParams((prev) => ({ ...prev, search: e.target.value, page: 1 }));
  };

  const handleFilterChange = (key: keyof StudentQueryParams, value: any) => {
    setQueryParams((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleSort = (field: string) => {
    setQueryParams((prev) => ({
      ...prev,
      sort: field,
      direction: prev.sort === field && prev.direction === 'asc' ? 'desc' : 'asc',
      page: 1,
    }));
  };

  const handlePageChange = (newPage: number) => {
    setQueryParams((prev) => ({ ...prev, page: newPage }));
  };

  // Open Create
  const handleOpenCreate = () => {
    setFormData({
      student_number: `2026-${Math.floor(10000 + Math.random() * 90000)}`,
      first_name: '',
      middle_name: '',
      last_name: '',
      suffix: '',
      birth_date: '2004-05-15',
      email: '',
      contact_number: '09123456789',
      address: 'Metro Manila, Philippines',
      program_id: programs[0]?.id || 1,
      year_level: '1',
      status: 'ACTIVE',
    });
    setFormErrors({});
    setIsCreateModalOpen(true);
  };

  // Open Edit
  const handleOpenEdit = (student: Student) => {
    setSelectedStudent(student);
    setFormData({
      student_number: student.student_number,
      first_name: student.first_name,
      middle_name: student.middle_name || '',
      last_name: student.last_name,
      suffix: student.suffix || '',
      birth_date: student.birth_date || '',
      email: student.email,
      contact_number: student.contact_number || '',
      address: student.address || '',
      program_id: student.program_id,
      year_level: student.year_level,
      status: student.status,
    });
    setFormErrors({});
    setIsEditModalOpen(true);
  };

  // Open Delete
  const handleOpenDelete = (student: Student) => {
    setSelectedStudent(student);
    setIsDeleteModalOpen(true);
  };

  // Submit Create
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormErrors({});

    try {
      await studentsApi.create(formData);
      toast.success('Student Created', `Successfully enrolled ${formData.first_name} ${formData.last_name}.`);
      setIsCreateModalOpen(false);
      loadStudents();
    } catch (err) {
      const valErrors = getValidationErrors(err);
      if (valErrors) {
        setFormErrors(valErrors);
      }
      toast.error('Creation Failed', getApiErrorMessage(err, 'Validation failed. Please check form fields.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Edit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    setIsSubmitting(true);
    setFormErrors({});

    try {
      await studentsApi.update(selectedStudent.id, formData);
      toast.success('Student Updated', `Student record ${formData.student_number} updated.`);
      setIsEditModalOpen(false);
      loadStudents();
    } catch (err) {
      const valErrors = getValidationErrors(err);
      if (valErrors) {
        setFormErrors(valErrors);
      }
      toast.error('Update Failed', getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Delete
  const handleDeleteConfirm = async () => {
    if (!selectedStudent) return;
    setIsSubmitting(true);
    try {
      await studentsApi.delete(selectedStudent.id);
      toast.success('Student Removed', `Student ${selectedStudent.student_number} has been deleted.`);
      setIsDeleteModalOpen(false);
      loadStudents();
    } catch (err) {
      toast.error('Deletion Failed', getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">
            <Users size={26} color="#3b82f6" />
            <span>Students Directory</span>
          </h1>
          <p className="page-subtitle">
            Manage student admissions, program enrollments, academic status, and records.
          </p>
        </div>

        <button onClick={handleOpenCreate} className="btn btn-primary">
          <Plus size={18} />
          <span>New Student</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'flex-end' }}>
          {/* Search */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Search size={14} />
              <span>Search Students</span>
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="Search by name, student no, email..."
              value={queryParams.search || ''}
              onChange={handleSearchChange}
            />
          </div>

          {/* Program Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Academic Program</label>
            <select
              className="form-select"
              value={queryParams.program_id || ''}
              onChange={(e) => handleFilterChange('program_id', e.target.value)}
            >
              <option value="">All Programs</option>
              {programs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} - {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Year Level Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Year Level</label>
            <select
              className="form-select"
              value={queryParams.year_level || ''}
              onChange={(e) => handleFilterChange('year_level', e.target.value)}
            >
              <option value="">All Year Levels</option>
              <option value="1">1st Year</option>
              <option value="2">2nd Year</option>
              <option value="3">3rd Year</option>
              <option value="4">4th Year</option>
              <option value="5">5th Year</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={queryParams.status || ''}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="GRADUATED">GRADUATED</option>
              <option value="DROPPED">DROPPED</option>
            </select>
          </div>

          {/* Reset Filters */}
          <div>
            <button
              className="btn btn-secondary"
              style={{ width: '100%' }}
              onClick={() =>
                setQueryParams({
                  search: '',
                  program_id: '',
                  year_level: '',
                  status: '',
                  sort: 'created_at',
                  direction: 'desc',
                  page: 1,
                  per_page: 15,
                })
              }
            >
              <RefreshCw size={16} />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {isLoading ? (
          <Spinner message="Fetching students from backend API..." />
        ) : students.length === 0 ? (
          <EmptyState
            title="No students found"
            description="Try adjusting your search keywords or filter criteria."
            action={
              <button onClick={handleOpenCreate} className="btn btn-primary btn-sm">
                <Plus size={16} />
                <span>Create Student</span>
              </button>
            }
          />
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th onClick={() => handleSort('student_number')} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span>Student No</span>
                        <ArrowUpDown size={12} />
                      </div>
                    </th>
                    <th onClick={() => handleSort('last_name')} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span>Full Name</span>
                        <ArrowUpDown size={12} />
                      </div>
                    </th>
                    <th>Program</th>
                    <th>Year Level</th>
                    <th>Status</th>
                    <th>Birth Date</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => {
                    const badge = getStatusBadge(student.status);
                    return (
                      <tr key={student.id}>
                        <td>
                          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: '#60a5fa' }}>
                            {student.student_number}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{formatStudentName(student)}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{student.email}</div>
                        </td>
                        <td>
                          <span style={{ fontWeight: 500 }}>{student.program?.code || '—'}</span>
                        </td>
                        <td>Year {student.year_level}</td>
                        <td>
                          <span className={`badge ${badge.bg}`}>{badge.text}</span>
                        </td>
                        <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {formatDate(student.birth_date)}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                            <button
                              onClick={() => setViewingStudent(student)}
                              className="btn btn-secondary btn-sm"
                              title="View Details"
                              style={{ padding: '0.35rem 0.5rem' }}
                            >
                              <Eye size={14} />
                            </button>

                            <Link
                              to={`/academic-record?student_id=${student.id}`}
                              className="btn btn-secondary btn-sm"
                              title="Academic Record"
                              style={{ padding: '0.35rem 0.5rem', color: '#a78bfa' }}
                            >
                              <FileSpreadsheet size={14} />
                            </Link>

                            <button
                              onClick={() => handleOpenEdit(student)}
                              className="btn btn-secondary btn-sm"
                              title="Edit Student"
                              style={{ padding: '0.35rem 0.5rem' }}
                            >
                              <Edit2 size={14} />
                            </button>

                            <button
                              onClick={() => handleOpenDelete(student)}
                              className="btn btn-ghost btn-sm"
                              title="Delete Student"
                              style={{ padding: '0.35rem 0.5rem', color: '#f87171' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={pagination.current_page}
              lastPage={pagination.last_page}
              total={pagination.total}
              perPage={pagination.per_page}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>

      {/* Create Student Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => !isSubmitting && setIsCreateModalOpen(false)}
        title="Create New Student"
        maxWidth="680px"
      >
        <form onSubmit={handleCreateSubmit}>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Student Number"
                name="student_number"
                required
                value={formData.student_number || ''}
                onChange={(e) => setFormData({ ...formData, student_number: e.target.value })}
                errors={formErrors.student_number}
              />

              <FormField
                label="Email Address"
                name="email"
                type="email"
                required
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                errors={formErrors.email}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              <FormField
                label="First Name"
                name="first_name"
                required
                value={formData.first_name || ''}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                errors={formErrors.first_name}
              />

              <FormField
                label="Middle Name"
                name="middle_name"
                value={formData.middle_name || ''}
                onChange={(e) => setFormData({ ...formData, middle_name: e.target.value })}
                errors={formErrors.middle_name}
              />

              <FormField
                label="Last Name"
                name="last_name"
                required
                value={formData.last_name || ''}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                errors={formErrors.last_name}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              <FormField
                label="Suffix"
                name="suffix"
                placeholder="Jr., III, etc."
                value={formData.suffix || ''}
                onChange={(e) => setFormData({ ...formData, suffix: e.target.value })}
                errors={formErrors.suffix}
              />

              <FormField
                label="Birth Date"
                name="birth_date"
                type="date"
                value={formData.birth_date || ''}
                onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
                errors={formErrors.birth_date}
              />

              <FormField
                label="Contact Number"
                name="contact_number"
                value={formData.contact_number || ''}
                onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
                errors={formErrors.contact_number}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              <SelectField
                label="Degree Program"
                name="program_id"
                required
                value={formData.program_id || ''}
                onChange={(e) => setFormData({ ...formData, program_id: Number(e.target.value) })}
                options={programs.map((p) => ({ value: p.id, label: `${p.code} - ${p.name}` }))}
                errors={formErrors.program_id}
              />

              <SelectField
                label="Year Level"
                name="year_level"
                required
                value={formData.year_level || '1'}
                onChange={(e) => setFormData({ ...formData, year_level: e.target.value as YearLevel })}
                options={[
                  { value: '1', label: '1st Year' },
                  { value: '2', label: '2nd Year' },
                  { value: '3', label: '3rd Year' },
                  { value: '4', label: '4th Year' },
                  { value: '5', label: '5th Year' },
                ]}
                errors={formErrors.year_level}
              />

              <SelectField
                label="Status"
                name="status"
                required
                value={formData.status || 'ACTIVE'}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as StudentStatus })}
                options={[
                  { value: 'ACTIVE', label: 'ACTIVE' },
                  { value: 'INACTIVE', label: 'INACTIVE' },
                  { value: 'GRADUATED', label: 'GRADUATED' },
                  { value: 'DROPPED', label: 'DROPPED' },
                ]}
                errors={formErrors.status}
              />
            </div>

            <FormField
              label="Home Address"
              name="address"
              isTextArea
              rows={2}
              value={formData.address || ''}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              errors={formErrors.address}
            />
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsCreateModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              <span>Create Student</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Student Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => !isSubmitting && setIsEditModalOpen(false)}
        title={`Edit Student: ${selectedStudent?.student_number}`}
        maxWidth="680px"
      >
        <form onSubmit={handleEditSubmit}>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Student Number"
                name="student_number"
                required
                value={formData.student_number || ''}
                onChange={(e) => setFormData({ ...formData, student_number: e.target.value })}
                errors={formErrors.student_number}
              />

              <FormField
                label="Email Address"
                name="email"
                type="email"
                required
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                errors={formErrors.email}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              <FormField
                label="First Name"
                name="first_name"
                required
                value={formData.first_name || ''}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                errors={formErrors.first_name}
              />

              <FormField
                label="Middle Name"
                name="middle_name"
                value={formData.middle_name || ''}
                onChange={(e) => setFormData({ ...formData, middle_name: e.target.value })}
                errors={formErrors.middle_name}
              />

              <FormField
                label="Last Name"
                name="last_name"
                required
                value={formData.last_name || ''}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                errors={formErrors.last_name}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              <SelectField
                label="Degree Program"
                name="program_id"
                required
                value={formData.program_id || ''}
                onChange={(e) => setFormData({ ...formData, program_id: Number(e.target.value) })}
                options={programs.map((p) => ({ value: p.id, label: `${p.code} - ${p.name}` }))}
                errors={formErrors.program_id}
              />

              <SelectField
                label="Year Level"
                name="year_level"
                required
                value={formData.year_level || '1'}
                onChange={(e) => setFormData({ ...formData, year_level: e.target.value as YearLevel })}
                options={[
                  { value: '1', label: '1st Year' },
                  { value: '2', label: '2nd Year' },
                  { value: '3', label: '3rd Year' },
                  { value: '4', label: '4th Year' },
                  { value: '5', label: '5th Year' },
                ]}
                errors={formErrors.year_level}
              />

              <SelectField
                label="Status"
                name="status"
                required
                value={formData.status || 'ACTIVE'}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as StudentStatus })}
                options={[
                  { value: 'ACTIVE', label: 'ACTIVE' },
                  { value: 'INACTIVE', label: 'INACTIVE' },
                  { value: 'GRADUATED', label: 'GRADUATED' },
                  { value: 'DROPPED', label: 'DROPPED' },
                ]}
                errors={formErrors.status}
              />
            </div>

            <FormField
              label="Home Address"
              name="address"
              isTextArea
              rows={2}
              value={formData.address || ''}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              errors={formErrors.address}
            />
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsEditModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        isLoading={isSubmitting}
        title="Delete Student Record"
        message={`Are you sure you want to delete ${selectedStudent ? formatStudentName(selectedStudent) : 'this student'} (${selectedStudent?.student_number})? This will remove all associated enrollments and grades.`}
        confirmText="Delete Record"
      />

      {/* View Student Details Modal */}
      <Modal
        isOpen={!!viewingStudent}
        onClose={() => setViewingStudent(null)}
        title="Student Profile"
        maxWidth="550px"
      >
        {viewingStudent && (
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <div
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '50%',
                  background: 'rgba(59, 130, 246, 0.2)',
                  border: '1px solid rgba(59, 130, 246, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#60a5fa',
                }}
              >
                <GraduationCap size={28} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff' }}>
                  {formatStudentName(viewingStudent)}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: '#60a5fa' }}>
                    {viewingStudent.student_number}
                  </span>
                  <span className={`badge ${getStatusBadge(viewingStudent.status).bg}`}>
                    {viewingStudent.status}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', fontSize: '0.875rem' }}>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.775rem' }}>Email</div>
                <div style={{ fontWeight: 500 }}>{viewingStudent.email}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.775rem' }}>Contact</div>
                <div style={{ fontWeight: 500 }}>{viewingStudent.contact_number || '—'}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.775rem' }}>Program</div>
                <div style={{ fontWeight: 500 }}>{viewingStudent.program?.name || '—'}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.775rem' }}>Year Level</div>
                <div style={{ fontWeight: 500 }}>Year {viewingStudent.year_level}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.775rem' }}>Birth Date</div>
                <div style={{ fontWeight: 500 }}>{formatDate(viewingStudent.birth_date)}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.775rem' }}>Address</div>
                <div style={{ fontWeight: 500 }}>{viewingStudent.address || '—'}</div>
              </div>
            </div>

            <div style={{ marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: '0.5rem' }}>
              <Link
                to={`/academic-record?student_id=${viewingStudent.id}`}
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={() => setViewingStudent(null)}
              >
                <FileSpreadsheet size={16} />
                <span>View Full Academic Record</span>
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
