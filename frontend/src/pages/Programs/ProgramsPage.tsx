import React, { useState, useEffect, useCallback } from 'react';
import { programsApi } from '../../api/programs';
import { Program } from '../../types';
import { useToast } from '../../context/ToastContext';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import { getStatusBadge } from '../../utils/formatters';
import { GraduationCap, Plus, Search, Edit2, Trash2, Loader2, RefreshCw } from 'lucide-react';
import { Spinner } from '../../components/Common/Spinner';
import { EmptyState } from '../../components/Common/EmptyState';
import { Modal } from '../../components/Common/Modal';
import { ConfirmDialog } from '../../components/Common/ConfirmDialog';
import { FormField } from '../../components/Forms/FormField';
import { SelectField } from '../../components/Forms/SelectField';
import { Pagination } from '../../components/Common/Pagination';

export const ProgramsPage: React.FC = () => {
  const toast = useToast();
  const [programs, setPrograms] = useState<Program[]>([]);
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
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);

  // Form
  const [formData, setFormData] = useState<Partial<Program>>({
    code: '',
    name: '',
    description: '',
    status: 'ACTIVE',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});

  const loadPrograms = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await programsApi.getAll({ search, status, page, per_page: 15 });
      setPrograms(res.data);
      setPagination({
        current_page: res.current_page,
        last_page: res.last_page,
        total: res.total,
        per_page: res.per_page,
      });
    } catch (err) {
      toast.error('Failed to load programs', getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [search, status, page, toast]);

  useEffect(() => {
    loadPrograms();
  }, [loadPrograms]);

  const handleOpenCreate = () => {
    setFormData({ code: '', name: '', description: '', status: 'ACTIVE' });
    setFormErrors({});
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (prog: Program) => {
    setSelectedProgram(prog);
    setFormData({
      code: prog.code,
      name: prog.name,
      description: prog.description || '',
      status: prog.status,
    });
    setFormErrors({});
    setIsEditOpen(true);
  };

  const handleOpenDelete = (prog: Program) => {
    setSelectedProgram(prog);
    setIsDeleteOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormErrors({});
    try {
      await programsApi.create(formData);
      toast.success('Program Created', `Academic program ${formData.code} created.`);
      setIsCreateOpen(false);
      loadPrograms();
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
    if (!selectedProgram) return;
    setIsSubmitting(true);
    setFormErrors({});
    try {
      await programsApi.update(selectedProgram.id, formData);
      toast.success('Program Updated', `Academic program ${formData.code} updated.`);
      setIsEditOpen(false);
      loadPrograms();
    } catch (err) {
      const val = getValidationErrors(err);
      if (val) setFormErrors(val);
      toast.error('Update failed', getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedProgram) return;
    setIsSubmitting(true);
    try {
      await programsApi.delete(selectedProgram.id);
      toast.success('Program Deleted', `Program ${selectedProgram.code} has been deleted.`);
      setIsDeleteOpen(false);
      loadPrograms();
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
            <GraduationCap size={26} color="#8b5cf6" />
            <span>Academic Programs</span>
          </h1>
          <p className="page-subtitle">Degree programs and curriculum specifications</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary">
          <Plus size={18} />
          <span>New Program</span>
        </button>
      </div>

      {/* Filter */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Search Programs</label>
            <input
              type="text"
              className="form-input"
              placeholder="Search code or name..."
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
          <Spinner message="Loading programs..." />
        ) : programs.length === 0 ? (
          <EmptyState
            title="No academic programs found"
            action={
              <button onClick={handleOpenCreate} className="btn btn-primary btn-sm">
                <Plus size={16} />
                <span>Create Program</span>
              </button>
            }
          />
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Program Code</th>
                    <th>Program Name</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {programs.map((prog) => (
                    <tr key={prog.id}>
                      <td>
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#a78bfa' }}>
                          {prog.code}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{prog.name}</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        {prog.description || '—'}
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadge(prog.status).bg}`}>
                          {prog.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                          <button
                            onClick={() => handleOpenEdit(prog)}
                            className="btn btn-secondary btn-sm"
                            title="Edit"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleOpenDelete(prog)}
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
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Academic Program">
        <form onSubmit={handleCreateSubmit}>
          <div className="modal-body">
            <FormField
              label="Program Code"
              name="code"
              required
              placeholder="e.g. BSIT, BSCS, BSCpE"
              value={formData.code || ''}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              errors={formErrors.code}
            />

            <FormField
              label="Program Name"
              name="name"
              required
              placeholder="e.g. Bachelor of Science in Information Technology"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              errors={formErrors.name}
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
            <button type="button" className="btn btn-secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              <span>Create Program</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title={`Edit Program: ${selectedProgram?.code}`}>
        <form onSubmit={handleEditSubmit}>
          <div className="modal-body">
            <FormField
              label="Program Code"
              name="code"
              required
              value={formData.code || ''}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              errors={formErrors.code}
            />

            <FormField
              label="Program Name"
              name="name"
              required
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              errors={formErrors.name}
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
        title="Delete Academic Program"
        message={`Are you sure you want to delete ${selectedProgram?.code} - ${selectedProgram?.name}? This action cannot be undone.`}
      />
    </div>
  );
};
