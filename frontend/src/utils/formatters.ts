import { Student, UserRole } from '../types';

export function formatStudentName(student: Partial<Student> | null | undefined): string {
  if (!student) return 'N/A';
  const parts = [student.last_name, student.first_name, student.middle_name, student.suffix].filter(Boolean);
  if (parts.length === 0) return 'Unnamed Student';
  return `${student.last_name}, ${student.first_name} ${student.middle_name || ''} ${student.suffix || ''}`.trim();
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function getRoleColor(role: UserRole | string): { bg: string; text: string; border: string } {
  switch (role) {
    case 'ADMIN':
      return { bg: 'bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-500/20' };
    case 'REGISTRAR':
      return { bg: 'bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-500/20' };
    case 'INSTRUCTOR':
      return { bg: 'bg-sky-500/10', text: 'text-sky-600 dark:text-sky-400', border: 'border-sky-500/20' };
    case 'STUDENT':
      return { bg: 'bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/20' };
    default:
      return { bg: 'bg-slate-500/10', text: 'text-slate-600 dark:text-slate-400', border: 'border-slate-500/20' };
  }
}

export function getStatusBadge(status?: string): { bg: string; text: string } {
  switch (status?.toUpperCase()) {
    case 'ACTIVE':
    case 'ENROLLED':
    case 'OPEN':
    case 'PASSED':
      return { bg: 'badge-active', text: status };
    case 'INACTIVE':
    case 'CLOSED':
    case 'DROPPED':
    case 'FAILED':
      return { bg: 'badge-inactive', text: status };
    case 'GRADUATED':
    case 'EXCELLENT':
    case 'SATISFACTORY':
      return { bg: 'badge-success', text: status };
    case 'DRAFT':
    case 'WITHDRAWN':
      return { bg: 'badge-warning', text: status };
    default:
      return { bg: 'badge-neutral', text: status || 'UNKNOWN' };
  }
}

export function calculateGPA(grades: { final_grade?: number | string | null; units?: number }[]): string {
  let totalUnits = 0;
  let totalWeightedScore = 0;

  for (const g of grades) {
    const num = typeof g.final_grade === 'number' ? g.final_grade : parseFloat(g.final_grade || '0');
    const u = g.units || 3;
    if (!isNaN(num) && num > 0) {
      totalWeightedScore += num * u;
      totalUnits += u;
    }
  }

  if (totalUnits === 0) return 'N/A';
  return (totalWeightedScore / totalUnits).toFixed(2);
}
