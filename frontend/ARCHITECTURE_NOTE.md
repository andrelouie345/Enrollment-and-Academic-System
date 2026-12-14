# Frontend Architecture & Technical Design Note

## 1. System Overview & Architecture

The frontend application is a client-side Single Page Application (SPA) built using **React 18**, **TypeScript**, and **Vite 6**. It strictly functions as a presentation and interaction layer for the existing Laravel REST API (`/api/v1`), maintaining a clear separation of concerns.

```
+-------------------------------------------------------------+
|                      Browser Client                         |
|                                                             |
|  +-------------------------------------------------------+  |
|  |       React Router (Public & Protected Routes)        |  |
|  +-------------------------------------------------------+  |
|                             |                               |
|  +--------------------------+----------------------------+  |
|  |  Context Layer (AuthContext, ToastContext)            |  |
|  +-------------------------------------------------------+  |
|                             |                               |
|  +--------------------------+----------------------------+  |
|  |  Domain Pages (Students, Offerings, Grades, etc.)     |  |
|  +-------------------------------------------------------+  |
|                             |                               |
|  +--------------------------+----------------------------+  |
|  |  Reusable UI Components (Modals, Forms, Tables)       |  |
|  +-------------------------------------------------------+  |
|                             |                               |
|  +--------------------------+----------------------------+  |
|  |  Central API Service Layer (Axios with Interceptors)  |  |
|  +-------------------------------------------------------+  |
+-----------------------------|-------------------------------+
                              | HTTP / JSON (Bearer Token)
                              v
+-------------------------------------------------------------+
|               Authoritative Backend REST API                |
|                    (Laravel 12 / Sanctum)                   |
+-------------------------------------------------------------+
                              |
                              v
+-------------------------------------------------------------+
|                   Relational Database                       |
+-------------------------------------------------------------+
```

---

## 2. API Client & Error Normalization Strategy

All HTTP communication is consolidated in `src/api/client.ts`:

- **Request Interceptor**: Automatically inspects `localStorage` for `sims_auth_token` and injects `Authorization: Bearer <token>` on outgoing requests.
- **Response Interceptor**:
  - **401 Unauthorized**: Automatically clears expired credentials and triggers authentication refresh.
  - **403 Forbidden**: Signals access denial when a role attempts an unauthorized action.
  - **404 Not Found**: Surfaces resource-missing feedback.
  - **409 Conflict**: Captures business-rule conflicts (such as duplicate enrollments) and passes server messages to the UI.
  - **422 Unprocessable Content**: Normalizes Laravel field-level validation dictionaries (`Record<string, string[]>`) for direct binding to form inputs.
  - **Network Errors**: Detects offline/unreachable backend servers and presents non-blocking recovery banners.

---

## 3. Authentication & Role-Aware User Experience

- **Session Persistence**: Authentication state (`user` object and plain text Sanctum token) is kept in React State and mirrored to `localStorage`.
- **Route Guards**:
  - `ProtectedRoute`: Verifies that a valid token and user session exist. If unauthorized, redirects to `/login`.
  - `RoleGuard`: Compares `user.role` against authorized roles (`ADMIN`, `REGISTRAR`, `INSTRUCTOR`, `STUDENT`). Redirects to `/forbidden` if access is restricted.
- **Security Boundary Principle**: Frontend role checks only enhance user experience (by hiding irrelevant links or disabling unauthorized controls). The Laravel backend remains the authoritative enforcement point for authorization.

---

## 4. State & Data Synchronization

- **Server-State Isolation**: Data fetched from collection endpoints (Students, Programs, Courses, Offerings, Enrollments) is stored in local page state and refreshed upon mutations (Create, Update, Delete) to ensure synchronization.
- **Backend Pagination**: Table views utilize backend metadata (`current_page`, `last_page`, `total`, `per_page`) to drive pagination controls without loading unbounded datasets into memory.
- **Form State & Field Validation**: Forms maintain reactive state and immediately clear field-level errors when the user edits the input.
