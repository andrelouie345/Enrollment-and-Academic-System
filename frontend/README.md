# Student Information Management System - Frontend Client

This project is a React (TypeScript + Vite) single-page application built for **Laboratory Activity III: AI-Assisted Frontend Framework Integration with an Existing REST API**. It consumes the Laravel REST API developed in Activity II.

---

## 🚀 Technology Stack

- **Framework**: React 18 with TypeScript
- **Bundler & Dev Server**: Vite 6
- **Routing**: React Router DOM v6
- **HTTP & REST Client**: Axios with custom interceptors and error normalizer
- **Icons**: Lucide React
- **Design System**: Vanilla CSS Design Tokens (Glassmorphism, Responsive Grid, Modals, Toasts)
- **Testing**: Vitest & React Testing Library

---

## 🛠️ Prerequisites

- **Node.js**: v18+ (Tested on Node v24)
- **Backend API**: The Laravel REST API running at `http://localhost:8000/api/v1`

---

## 📦 Installation & Setup

1. Open your terminal in the `frontend/` directory:

```bash
cd frontend
npm install
```

2. Configure environment variables:

```bash
cp .env.example .env
```

Ensure `.env` contains:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

3. Start the development server:

```bash
npm run dev
```

The application will be accessible at: `http://localhost:5173`.

---

## 🔑 Demo User Accounts

The login screen includes one-click quick-fill buttons for demo credentials:

| Role | Email | Password | Allowed Access |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@example.com` | `admin123` | Full access to all management modules & academic transactions |
| **Registrar / Staff** | `registrar@example.com` | `registrar123` | Student admissions, programs, courses, terms, offerings, enrollments |
| **Instructor** | `instructor1@example.com` | `instructor123` | Assigned course offerings, student rosters, grade encoding |
| **Student** | `student1@example.com` | `student123` | Own profile, own enrollments, own grades, own academic transcript |

---

## 🧪 Running Automated Tests

Run the Vitest test suite:

```bash
npm test
```

To build for production:

```bash
npm run build
```

---

## 📂 Project Architecture

```
frontend/
├── src/
│   ├── api/                  # Central API client (Axios) & domain service layers
│   │   ├── client.ts         # Bearer token injection, 401/403/409/422/500 handler
│   │   ├── auth.ts           # Login, logout, me
│   │   ├── students.ts       # Student CRUD, filters, pagination, transcript
│   │   ├── programs.ts       # Degree programs CRUD
│   │   ├── courses.ts        # Courses CRUD
│   │   ├── terms.ts          # Academic terms CRUD
│   │   ├── offerings.ts      # Course offerings & student rosters
│   │   ├── enrollments.ts    # Enrollments & conflict handling
│   │   └── grades.ts         # Grades encoding & remarks
│   ├── context/              # Global React contexts
│   │   ├── AuthContext.tsx   # Authenticated session, user role, route guards
│   │   └── ToastContext.tsx  # Non-blocking alerts (success, error, warning, info)
│   ├── components/           # Reusable UI components
│   │   ├── Layout/           # Sidebar, Navbar, AppLayout, RoleBadge, NetworkBanner
│   │   ├── Common/           # DataTable, Pagination, Modal, ConfirmDialog, Spinner, StatCard
│   │   └── Forms/            # FormField, SelectField, InputError
│   ├── pages/                # Route views per module
│   │   ├── Auth/             # LoginPage with quick demo login
│   │   ├── Dashboard/        # Role-tailored metrics & quick actions
│   │   ├── Students/         # Student directory, filters, pagination, CRUD modals
│   │   ├── Programs/         # Programs CRUD
│   │   ├── Courses/          # Courses CRUD
│   │   ├── AcademicTerms/    # Academic terms CRUD
│   │   ├── CourseOfferings/  # Offerings management & roster viewer
│   │   ├── Enrollments/      # Student registration & 409 conflict handling
│   │   ├── Grades/           # Grade encoding & updates
│   │   ├── AcademicRecord/   # Aggregated transcript by term with GPA
│   │   ├── Profile/          # Authenticated user & token inspection
│   │   └── Errors/           # 403 Forbidden & 404 Not Found
│   ├── types/                # TypeScript interfaces matching backend models
│   ├── utils/                # Formatters, role color helpers, GPA calculation
│   ├── App.tsx               # Router configuration & protected route guards
│   └── main.tsx              # App mounting
├── tests/                    # Vitest integration tests
├── .env.example
├── package.json
├── API_INTEGRATION_MAP.md    # Feature to REST endpoint mapping
├── AI_DEVELOPMENT_LOG.md     # AI Assisted Development Log
└── ARCHITECTURE_NOTE.md      # Architecture, security approach, state strategy
```
