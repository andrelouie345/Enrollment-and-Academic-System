import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LoginPage } from '../src/pages/Auth/LoginPage';
import { AuthProvider } from '../src/context/AuthContext';
import { ToastProvider } from '../src/context/ToastContext';
import { BrowserRouter } from 'react-router-dom';
import React from 'react';

// Mock authApi
vi.mock('../src/api/auth', () => ({
  authApi: {
    login: vi.fn().mockResolvedValue({
      user: { id: 1, name: 'Administrator', email: 'admin@example.com', role: 'ADMIN', status: 'ACTIVE' },
      token: 'mock-test-token-12345',
      token_type: 'Bearer',
    }),
    getCurrentUser: vi.fn().mockResolvedValue({
      id: 1,
      name: 'Administrator',
      email: 'admin@example.com',
      role: 'ADMIN',
      status: 'ACTIVE',
    }),
    logout: vi.fn().mockResolvedValue(undefined),
  },
}));

describe('LoginPage Component', () => {
  it('renders login form with demo account helpers', () => {
    render(
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <LoginPage />
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    );

    expect(screen.getByText(/Sign In to SIMS/i)).toBeInTheDocument();
    expect(screen.getByText(/Quick Demo Accounts/i)).toBeInTheDocument();
    expect(screen.getByText(/Admin/i)).toBeInTheDocument();
    expect(screen.getByText(/Registrar/i)).toBeInTheDocument();
  });

  it('populates credentials when quick demo button is clicked', () => {
    render(
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <LoginPage />
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    );

    const adminDemoBtn = screen.getByRole('button', { name: /Admin/i });
    fireEvent.click(adminDemoBtn);

    const emailInput = screen.getByPlaceholderText(/e.g. admin@example.com/i) as HTMLInputElement;
    expect(emailInput.value).toBe('admin@example.com');
  });
});
