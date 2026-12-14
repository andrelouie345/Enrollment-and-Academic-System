<?php

namespace App\Policies;

use App\Models\Program;
use App\Models\User;

class ProgramPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['ADMIN', 'REGISTRAR', 'INSTRUCTOR', 'STUDENT'], true);
    }

    public function view(User $user, Program $program): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['ADMIN', 'REGISTRAR'], true);
    }

    public function update(User $user, Program $program): bool
    {
        return in_array($user->role, ['ADMIN', 'REGISTRAR'], true);
    }

    public function delete(User $user, Program $program): bool
    {
        return in_array($user->role, ['ADMIN', 'REGISTRAR'], true);
    }
}
