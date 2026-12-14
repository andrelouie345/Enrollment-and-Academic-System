import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  lastPage: number;
  total?: number;
  perPage?: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  lastPage,
  total,
  perPage,
  onPageChange,
}) => {
  if (lastPage <= 1 && (!total || total === 0)) return null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1rem 1.25rem',
        borderTop: '1px solid var(--border-subtle)',
        flexWrap: 'wrap',
        gap: '0.75rem',
      }}
    >
      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
        {total !== undefined ? (
          <>
            Showing <strong style={{ color: 'var(--text-primary)' }}>{Math.min(total, (currentPage - 1) * (perPage || 15) + 1)}</strong> to{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{Math.min(total, currentPage * (perPage || 15))}</strong> of{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{total}</strong> results
          </>
        ) : (
          <>Page {currentPage} of {lastPage}</>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => onPageChange(1)}
          disabled={currentPage <= 1}
          aria-label="First page"
          style={{ width: '32px', padding: '0', justifyContent: 'center' }}
        >
          <ChevronsLeft size={15} />
        </button>

        <button
          className="btn btn-secondary btn-sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          style={{ padding: '0 0.65rem', gap: '0.3rem' }}
        >
          <ChevronLeft size={15} />
          <span>Prev</span>
        </button>

        <span
          style={{
            fontSize: '0.85rem',
            fontWeight: 600,
            padding: '0.3rem 0.75rem',
            background: 'rgba(59, 130, 246, 0.15)',
            color: '#60a5fa',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
          }}
        >
          {currentPage} / {lastPage || 1}
        </span>

        <button
          className="btn btn-secondary btn-sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= lastPage}
          aria-label="Next page"
          style={{ padding: '0 0.65rem', gap: '0.3rem' }}
        >
          <span>Next</span>
          <ChevronRight size={15} />
        </button>

        <button
          className="btn btn-secondary btn-sm"
          onClick={() => onPageChange(lastPage)}
          disabled={currentPage >= lastPage}
          aria-label="Last page"
          style={{ width: '32px', padding: '0', justifyContent: 'center' }}
        >
          <ChevronsRight size={15} />
        </button>
      </div>
    </div>
  );
};
