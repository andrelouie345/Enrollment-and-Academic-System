import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { StudentsPage } from '../src/pages/Students/StudentsPage';
import { AuthProvider } from '../src/context/AuthContext';
import { ToastProvider } from '../src/context/ToastContext';
import { BrowserRouter } from 'react-router-dom';
import React from 'react';

// Mock studentsApi & programsApi
vi.mock('../src/api/students', () => ({
  studentsApi: {
    getAll: vi.fn().mockResolvedValue({
      items: [
        {
          id: 1,
          student_number: '2026-0001',
          first_name: 'Juan',
          last_name: 'Dela Cruz',
          email: 'juan@example.com',
          program_id: 1,
          year_level: '3',
          status: 'ACTIVE',
          birth_date: '2003-01-01',
          program: { id: 1, code: 'BSIT', name: 'Information Technology' },
        },
      ],
      pagination: {
        current_page: 1,
        last_page: 1,
        per_page: 15,
        total: 1,
      },
    }),
  },
}));

vi.mock('../src/api/programs', () => ({
  programsApi: {
    getAll: vi.fn().mockResolvedValue({
      data: [{ id: 1, code: 'BSIT', name: 'Information Technology' }],
    }),
  },
}));

describe('StudentsPage Component', () => {
  it('renders students table and displays student records', async () => {
    render(
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <StudentsPage />
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('2026-0001')).toBeInTheDocument();
      expect(screen.getByText(/Dela Cruz, Juan/i)).toBeInTheDocument();
      expect(screen.getByText('BSIT')).toBeInTheDocument();
    });
  });
});
