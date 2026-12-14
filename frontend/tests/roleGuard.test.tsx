import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RoleBadge } from '../src/components/Layout/RoleBadge';
import React from 'react';

describe('RoleBadge Component', () => {
  it('renders correct badge text for Admin', () => {
    render(<RoleBadge role="ADMIN" />);
    expect(screen.getByText('ADMIN')).toBeInTheDocument();
  });

  it('renders correct badge text for Student', () => {
    render(<RoleBadge role="STUDENT" />);
    expect(screen.getByText('STUDENT')).toBeInTheDocument();
  });

  it('renders correct badge text for Instructor', () => {
    render(<RoleBadge role="INSTRUCTOR" />);
    expect(screen.getByText('INSTRUCTOR')).toBeInTheDocument();
  });
});
