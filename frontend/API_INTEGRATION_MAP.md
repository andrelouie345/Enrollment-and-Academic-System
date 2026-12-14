# API Integration Map

This document maps each frontend user interface view to the corresponding backend REST API endpoints, HTTP methods, and role authorization requirements.

| Frontend Page / Feature | REST Endpoint | HTTP Method | Allowed Roles | Description & Data Flow |
| :--- | :--- | :---: | :--- | :--- |
| **Authentication** | `/api/v1/auth/login` | `POST` | Public | Submits credentials (`email`, `password`); returns Sanctum token and user profile. |
| **Session Invalidation** | `/api/v1/auth/logout` | `POST` | Authenticated | Revokes current Sanctum access token and clears local storage. |
| **Current User Verification** | `/api/v1/auth/me` | `GET` | Authenticated | Retrieves current authenticated user record and role on page load or refresh. |
| **Dashboard Metrics** | `/api/v1/students`<br>`/api/v1/programs`<br>`/api/v1/courses`<br>`/api/v1/course-offerings`<br>`/api/v1/enrollments` | `GET` | Admin, Registrar | Loads collection pagination summaries (`total`) to compute system cards. |
| **Students Directory** | `/api/v1/students` | `GET` | Admin, Registrar | Lists students with query params (`?search=`, `?program_id=`, `?year_level=`, `?status=`, `?sort=`, `?direction=`, `?page=`, `?per_page=`). |
| **Create Student** | `/api/v1/students` | `POST` | Admin, Registrar | Creates a new student profile; captures 422 validation errors (e.g. duplicate student number). |
| **Retrieve Student** | `/api/v1/students/{id}` | `GET` | Admin, Registrar, Student (self) | Retrieves student details with associated program; enforces object-level authorization for students. |
| **Update Student** | `/api/v1/students/{id}` | `PUT` | Admin, Registrar | Updates student information with backend validation. |
| **Delete Student** | `/api/v1/students/{id}` | `DELETE` | Admin, Registrar | Deletes student record and cascades related enrollment relations. |
| **Programs Catalog** | `/api/v1/programs` | `GET` / `POST` | Admin, Registrar | Lists and creates academic degree programs. |
| **Program Details / Edit** | `/api/v1/programs/{id}` | `GET` / `PUT` / `DELETE` | Admin, Registrar | Retrieves, updates, or deletes degree programs. |
| **Courses Catalog** | `/api/v1/courses` | `GET` / `POST` | Admin, Registrar | Lists and creates curricular subjects with units weighting. |
| **Course Details / Edit** | `/api/v1/courses/{id}` | `GET` / `PUT` / `DELETE` | Admin, Registrar | Retrieves, updates, or deletes courses. |
| **Academic Terms** | `/api/v1/academic-terms` | `GET` / `POST` | Admin, Registrar | Lists and manages academic years and semesters (`1ST`, `2ND`, `SUMMER`). |
| **Term Details / Edit** | `/api/v1/academic-terms/{id}` | `GET` / `PUT` / `DELETE` | Admin, Registrar | Updates or deletes academic terms. |
| **Course Offerings** | `/api/v1/course-offerings` | `GET` / `POST` | Admin, Registrar, Instructor | Lists offerings and creates new section schedules with instructor lookup. |
| **Offering Details / Edit** | `/api/v1/course-offerings/{id}` | `GET` / `PUT` / `DELETE` | Admin, Registrar | Updates offering details or capacity. |
| **Offering Enrolled Students** | `/api/v1/course-offerings/{id}/students` | `GET` | Admin, Registrar, Instructor | Retrieves student roster currently enrolled in the specified offering. |
| **Enrollments Desk** | `/api/v1/enrollments` | `GET` | Admin, Registrar | Lists student enrollments with student and offering filters. |
| **Enroll Student** | `/api/v1/enrollments` | `POST` | Admin, Registrar | Registers a student into an offering; handles `409 Conflict` on duplicate enrollment. |
| **Update Enrollment** | `/api/v1/enrollments/{id}` | `PUT` / `DELETE` | Admin, Registrar | Updates status (`ENROLLED`, `DROPPED`, `WITHDRAWN`) or drops registration. |
| **Student Enrollments** | `/api/v1/students/{id}/enrollments` | `GET` | Admin, Registrar, Student (self) | Retrieves enrolled courses for a given student. |
| **Grades Management** | `/api/v1/grades` | `GET` / `POST` | Admin, Registrar, Instructor | Lists grades and encodes midterm & final ratings for enrollments. |
| **Update Grade** | `/api/v1/grades/{id}` | `PUT` | Admin, Registrar, Instructor | Modifies student midterm and final grades with rating remarks. |
| **Student Grades** | `/api/v1/students/{id}/grades` | `GET` | Admin, Registrar, Student (self) | Retrieves all grade records for a specific student. |
| **Academic Transcript** | `/api/v1/students/{id}/academic-record` | `GET` | Admin, Registrar, Student (self) | Aggregated student record grouped by academic year and semester with GPA. |
| **API Documentation** | `/api/docs` | `GET` | Public | Provides OpenAPI 3.0 specification. |
