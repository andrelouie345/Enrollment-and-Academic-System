<?php

namespace App\Policies;

use App\Models\Student;
use App\Models\User;

class StudentPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['ADMIN', 'REGISTRAR', 'INSTRUCTOR', 'STUDENT'], true);
    }

    public function view(User $user, Student $student): bool
    {
        if (in_array($user->role, ['ADMIN', 'REGISTRAR'], true)) {
            return true;
        }

        if ($user->role === 'INSTRUCTOR') {
            return true;
        }

        return $user->role === 'STUDENT' && ($user->id === $student->user_id || $user->id === $student->id);
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['ADMIN', 'REGISTRAR'], true);
    }

    public function update(User $user, Student $student): bool
    {
        if (in_array($user->role, ['ADMIN', 'REGISTRAR'], true)) {
            return true;
        }

        return $user->role === 'STUDENT' && ($user->id === $student->user_id || $user->id === $student->id);
    }

    public function delete(User $user, Student $student): bool
    {
        return in_array($user->role, ['ADMIN', 'REGISTRAR'], true);
    }
}
