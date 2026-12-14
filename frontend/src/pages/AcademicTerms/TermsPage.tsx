import React, { useState, useEffect, useCallback } from 'react';
import { termsApi } from '../../api/terms';
import { AcademicTerm, TermSemester } from '../../types';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import { formatDate, getStatusBadge } from '../../utils/formatters';
import { Calendar, Plus, Edit2, Trash2, Loader2, RefreshCw } from 'lucide-react';
import { Spinner } from '../../components/Common/Spinner';
import { EmptyState } from '../../components/Common/EmptyState';
import { Modal } from '../../components/Common/Modal';
import { ConfirmDialog } from '../../components/Common/ConfirmDialog';
import { FormField } from '../../components/Forms/FormField';
import { SelectField } from '../../components/Forms/SelectField';
import { Pagination } from '../../components/Common/Pagination';

export const TermsPage: React.FC = () => {
  const toast = useToast();
  const [terms, setTerms] = useState<AcademicTerm[]>([]);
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
  const [selectedTerm, setSelectedTerm] = useState<AcademicTerm | null>(null);

  // Form
  const [formData, setFormData] = useState<Partial<AcademicTerm>>({
    academic_year: '2026-2027',
    semester: '1ST',
    start_date: '2026-08-15',
    end_date: '2026-12-20',
    status: 'ACTIVE',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});

  const loadTerms = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await termsApi.getAll({ search, status, page, per_page: 15 });
      setTerms(res.data);
      setPagination({
        current_page: res.current_page,
        last_page: res.last_page,
        total: res.total,
        per_page: res.per_page,
      });
    } catch (err) {
      toast.error('Failed to load academic terms', getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [search, status, page, toast]);

  useEffect(() => {
    loadTerms();
  }, [loadTerms]);

  const handleOpenCreate = () => {
    setFormData({
      academic_year: '2026-2027',
      semester: '1ST',
      start_date: '2026-08-15',
      end_date: '2026-12-20',
      status: 'ACTIVE',
    });
    setFormErrors({});
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (term: AcademicTerm) => {
    setSelectedTerm(term);
    setFormData({
      academic_year: term.academic_year,
      semester: term.semester,
      start_date: term.start_date,
      end_date: term.end_date,
      status: term.status,
    });
    setFormErrors({});
    setIsEditOpen(true);
  };

  const handleOpenDelete = (term: AcademicTerm) => {
    setSelectedTerm(term);
    setIsDeleteOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormErrors({});
    try {
      await termsApi.create(formData);
      toast.success('Term Created', `Academic term ${formData.academic_year} (${formData.semester}) created.`);
      setIsCreateOpen(false);
      loadTerms();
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
    if (!selectedTerm) return;
    setIsSubmitting(true);
    setFormErrors({});
    try {
      await termsApi.update(selectedTerm.id, formData);
      toast.success('Term Updated', `Academic term updated.`);
      setIsEditOpen(false);
      loadTerms();
    } catch (err) {
      const val = getValidationErrors(err);
      if (val) setFormErrors(val);
      toast.error('Update failed', getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedTerm) return;
    setIsSubmitting(true);
    try {
      await termsApi.delete(selectedTerm.id);
      toast.success('Term Deleted', `Academic term deleted.`);
      setIsDeleteOpen(false);
      loadTerms();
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
            <Calendar size={26} color="#f59e0b" />
            <span>Academic Terms</span>
          </h1>
          <p className="page-subtitle">School years, semesters, and active academic periods</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary">
          <Plus size={18} />
          <span>New Term</span>
        </button>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {isLoading ? (
          <Spinner message="Loading academic terms..." />
        ) : terms.length === 0 ? (
          <EmptyState
            title="No academic terms found"
            action={
              <button onClick={handleOpenCreate} className="btn btn-primary btn-sm">
                <Plus size={16} />
                <span>Create Term</span>
              </button>
            }
          />
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Academic Year</th>
                    <th>Semester</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {terms.map((term) => (
                    <tr key={term.id}>
                      <td>
                        <span style={{ fontWeight: 700, color: '#fbbf24' }}>
                          AY {term.academic_year}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600 }}>{term.semester} Semester</span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{formatDate(term.start_date)}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{formatDate(term.end_date)}</td>
                      <td>
                        <span className={`badge ${getStatusBadge(term.status).bg}`}>
                          {term.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                          <button
                            onClick={() => handleOpenEdit(term)}
                            className="btn btn-secondary btn-sm"
                            title="Edit"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleOpenDelete(term)}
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
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Academic Term">
        <form onSubmit={handleCreateSubmit}>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Academic Year"
                name="academic_year"
                required
                placeholder="e.g. 2026-2027"
                value={formData.academic_year || ''}
                onChange={(e) => setFormData({ ...formData, academic_year: e.target.value })}
                errors={formErrors.academic_year}
              />

              <SelectField
                label="Semester"
                name="semester"
                required
                value={formData.semester || '1ST'}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value as TermSemester })}
                options={[
                  { value: '1ST', label: '1st Semester' },
                  { value: '2ND', label: '2nd Semester' },
                  { value: 'SUMMER', label: 'Summer Term' },
                ]}
                errors={formErrors.semester}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Start Date"
                name="start_date"
                type="date"
                required
                value={formData.start_date || ''}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                errors={formErrors.start_date}
              />

              <FormField
                label="End Date"
                name="end_date"
                type="date"
                required
                value={formData.end_date || ''}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                errors={formErrors.end_date}
              />
            </div>

            <SelectField
              label="Status"
              name="status"
              required
              value={formData.status || 'ACTIVE'}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              options={[
                { value: 'ACTIVE', label: 'ACTIVE' },
                { value: 'CLOSED', label: 'CLOSED' },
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
              <span>Create Term</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title={`Edit Term: AY ${selectedTerm?.academic_year}`}>
        <form onSubmit={handleEditSubmit}>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Academic Year"
                name="academic_year"
                required
                value={formData.academic_year || ''}
                onChange={(e) => setFormData({ ...formData, academic_year: e.target.value })}
                errors={formErrors.academic_year}
              />

              <SelectField
                label="Semester"
                name="semester"
                required
                value={formData.semester || '1ST'}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value as TermSemester })}
                options={[
                  { value: '1ST', label: '1st Semester' },
                  { value: '2ND', label: '2nd Semester' },
                  { value: 'SUMMER', label: 'Summer Term' },
                ]}
                errors={formErrors.semester}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <FormField
                label="Start Date"
                name="start_date"
                type="date"
                required
                value={formData.start_date || ''}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                errors={formErrors.start_date}
              />

              <FormField
                label="End Date"
                name="end_date"
                type="date"
                required
                value={formData.end_date || ''}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                errors={formErrors.end_date}
              />
            </div>

            <SelectField
              label="Status"
              name="status"
              required
              value={formData.status || 'ACTIVE'}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              options={[
                { value: 'ACTIVE', label: 'ACTIVE' },
                { value: 'CLOSED', label: 'CLOSED' },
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
        title="Delete Academic Term"
        message={`Are you sure you want to delete AY ${selectedTerm?.academic_year} (${selectedTerm?.semester})?`}
      />
    </div>
  );
};
