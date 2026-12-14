export type UserRole = 'ADMIN' | 'REGISTRAR' | 'INSTRUCTOR' | 'STUDENT';
export type UserStatus = 'ACTIVE' | 'INACTIVE';
export type StudentStatus = 'ACTIVE' | 'INACTIVE' | 'GRADUATED' | 'DROPPED';
export type YearLevel = '1' | '2' | '3' | '4' | '5';
export type OfferingStatus = 'OPEN' | 'CLOSED' | 'DRAFT';
export type EnrollmentStatus = 'ENROLLED' | 'DROPPED' | 'WITHDRAWN';
export type TermSemester = '1ST' | '2ND' | 'SUMMER';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  created_at?: string;
  updated_at?: string;
}

export interface Program {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  status: 'ACTIVE' | 'INACTIVE';
  created_at?: string;
  updated_at?: string;
}

export interface Course {
  id: number;
  course_code: string;
  course_title: string;
  description?: string | null;
  units: number;
  status: 'ACTIVE' | 'INACTIVE';
  created_at?: string;
  updated_at?: string;
}

export interface AcademicTerm {
  id: number;
  academic_year: string;
  semester: TermSemester;
  start_date: string;
  end_date: string;
  status: 'ACTIVE' | 'CLOSED';
  created_at?: string;
  updated_at?: string;
}

export interface Student {
  id: number;
  user_id?: number | null;
  student_number: string;
  first_name: string;
  middle_name?: string | null;
  last_name: string;
  suffix?: string | null;
  birth_date?: string | null;
  email: string;
  contact_number?: string | null;
  address?: string | null;
  program_id: number;
  year_level: YearLevel;
  status: StudentStatus;
  program?: Program;
  user?: User;
  created_at?: string;
  updated_at?: string;
}

export interface CourseOffering {
  id: number;
  course_id: number;
  academic_term_id: number;
  instructor_id: number;
  section: string;
  schedule?: string | null;
  room?: string | null;
  capacity?: number | null;
  status: OfferingStatus;
  course?: Course;
  academic_term?: AcademicTerm;
  academicTerm?: AcademicTerm;
  instructor?: User;
  created_at?: string;
  updated_at?: string;
}

export interface Enrollment {
  id: number;
  student_id: number;
  course_offering_id: number;
  enrollment_date: string;
  status: EnrollmentStatus;
  student?: Student;
  course_offering?: CourseOffering;
  courseOffering?: CourseOffering;
  grade?: Grade;
  created_at?: string;
  updated_at?: string;
}

export interface Grade {
  id: number;
  enrollment_id: number;
  midterm_grade?: number | string | null;
  final_grade?: number | string | null;
  remarks?: string | null;
  enrollment?: Enrollment;
  created_at?: string;
  updated_at?: string;
}

export interface AcademicRecordTermItem {
  course: Course;
  enrollment: Enrollment;
  grade?: Grade | null;
}

export type AcademicRecordData = Record<string, AcademicRecordTermItem[]>;

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: Record<string, string[]>;
}

export interface PaginatedData<T> {
  items: T[];
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface LaravelPagination<T> {
  current_page: number;
  data: T[];
  first_page_url?: string;
  from?: number;
  last_page: number;
  last_page_url?: string;
  next_page_url?: string | null;
  path?: string;
  per_page: number;
  prev_page_url?: string | null;
  to?: number;
  total: number;
}
