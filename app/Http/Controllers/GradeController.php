<?php

namespace App\Http\Controllers;

use App\Models\Enrollment;
use App\Models\Grade;
use App\Models\Student;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class GradeController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $query = Grade::with(['enrollment.student', 'enrollment.courseOffering.course']);

        if ($request->filled('student_id')) {
            $query->whereHas('enrollment', function ($q) use ($request) {
                $q->where('student_id', $request->student_id);
            });
        }

        return $this->success($query->paginate($request->input('per_page', 15)), 'Grades retrieved successfully.');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'enrollment_id' => ['required', 'exists:enrollments,id'],
            'midterm_grade' => ['nullable', 'numeric', 'between:0,100'],
            'final_grade' => ['nullable', 'numeric', 'between:0,100'],
            'remarks' => ['nullable', 'string', 'max:255'],
        ]);

        $exists = Grade::where('enrollment_id', $validated['enrollment_id'])->exists();
        if ($exists) {
            return $this->error('A grade already exists for this enrollment.', null, 409);
        }

        $grade = Grade::create($validated);

        return $this->success($grade->load('enrollment'), 'Grade created successfully.', 201);
    }

    public function show(Grade $grade)
    {
        return $this->success($grade->load('enrollment'), 'Grade retrieved successfully.');
    }

    public function update(Request $request, Grade $grade)
    {
        $user = Auth::user();
        if ($user && ! in_array($user->role, ['ADMIN', 'REGISTRAR', 'INSTRUCTOR'], true)) {
            return $this->error('Only authorized staff can modify grades.', null, 403);
        }

        $validated = $request->validate([
            'midterm_grade' => ['sometimes', 'numeric', 'between:0,100'],
            'final_grade' => ['sometimes', 'numeric', 'between:0,100'],
            'remarks' => ['nullable', 'string', 'max:255'],
        ]);

        $grade->update($validated);

        return $this->success($grade->load('enrollment'), 'Grade updated successfully.');
    }

    public function destroy(Grade $grade)
    {
        $user = Auth::user();
        if ($user && ! in_array($user->role, ['ADMIN', 'REGISTRAR'], true)) {
            return $this->error('Only authorized staff can delete grades.', null, 403);
        }

        $grade->delete();

        return $this->success(null, 'Grade deleted successfully.', 204);
    }

    public function byStudent(Student $student)
    {
        $grades = Grade::whereHas('enrollment', function ($q) use ($student) {
            $q->where('student_id', $student->id);
        })->with(['enrollment.courseOffering.course', 'enrollment.courseOffering.academicTerm'])->get();

        return $this->success($grades, 'Student grades retrieved successfully.');
    }
}
