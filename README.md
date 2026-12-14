# Student Information Management REST API

This project is a Laravel-based backend REST API for managing students, programs, courses, academic terms, course offerings, enrollments, grades, and academic records.

## Technology Stack

- Laravel 12
- PHP 8.2
- SQLite for local reproducibility
- Laravel Sanctum for secure token authentication
- PHPUnit for automated tests

## Prerequisites

- PHP 8.2+
- Composer
- Local terminal access

## Installation

1. Clone or open the project folder.
2. Run the following commands:

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed
```

3. Start the API:

```bash
php artisan serve
```

## Environment Configuration

The app uses SQLite by default so the system is reproducible without MySQL setup. Adjust `.env` only if you want to move to a different database driver.

## Demo Accounts

- admin@example.com / admin123
- registrar@example.com / registrar123
- instructor1@example.com / instructor123
- student1@example.com / student123
- student2@example.com / student123

## API Documentation

The documentation endpoint is available at:

```text
GET /api/docs
```

## Running Tests

```bash
php artisan test
```

## Security Approach

- Passwords are hashed with Laravel's hashing layer.
- Authentication uses API tokens with Sanctum.
- Student access is restricted by object-level checks.
- All requests are validated before persistence.
- Error output uses a controlled JSON structure without exposing internals.

## AI-assisted Development Summary

This backend was produced incrementally using Laravel and verified with automated tests. The work was reviewed after each meaningful change and the final project is designed to be demonstrable and reproducible.
