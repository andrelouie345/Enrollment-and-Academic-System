<?php

namespace App\Http\Controllers;

use App\Models\Enrollment;
use App\Models\Student;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class EnrollmentController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $query = Enrollment::with(['student', 'courseOffering.course', 'courseOffering.academicTerm']);

        if ($request->filled('student_id')) {
            $query->where('student_id', $request->student_id);
        }

        if ($request->filled('course_offering_id')) {
            $query->where('course_offering_id', $request->course_offering_id);
        }

        return $this->success($query->orderBy('enrollment_date', 'desc')->paginate($request->input('per_page', 15)), 'Enrollments retrieved successfully.');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'course_offering_id' => ['required', 'exists:course_offerings,id'],
            'enrollment_date' => ['required', 'date'],
            'status' => ['required', 'in:ENROLLED,DROPPED,WITHDRAWN'],
        ]);

        $existing = Enrollment::where('student_id', $validated['student_id'])
            ->where('course_offering_id', $validated['course_offering_id'])
            ->first();

        if ($existing) {
            return $this->error('Duplicate enrollment is not allowed for the same student and course offering.', null, 409);
        }

        $enrollment = Enrollment::create($validated);

        return $this->success($enrollment->load(['student', 'courseOffering']), 'Enrollment created successfully.', 201);
    }

    public function show(Enrollment $enrollment)
    {
        return $this->success($enrollment->load(['student', 'courseOffering']), 'Enrollment retrieved successfully.');
    }

    public function update(Request $request, Enrollment $enrollment)
    {
        $validated = $request->validate([
            'status' => ['sometimes', 'in:ENROLLED,DROPPED,WITHDRAWN'],
            'enrollment_date' => ['sometimes', 'date'],
        ]);

        $enrollment->update($validated);

        return $this->success($enrollment->load(['student', 'courseOffering']), 'Enrollment updated successfully.');
    }

    public function destroy(Enrollment $enrollment)
    {
        $enrollment->delete();

        return $this->success(null, 'Enrollment deleted successfully.', 204);
    }

    public function byStudent(Student $student)
    {
        return $this->success($student->enrollments()->with(['courseOffering.course', 'courseOffering.academicTerm'])->get(), 'Student enrollments retrieved successfully.');
    }
}
