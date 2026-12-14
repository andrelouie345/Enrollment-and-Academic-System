<?php

namespace App\Http\Controllers;

use App\Models\CourseOffering;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class CourseOfferingController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $query = CourseOffering::with(['course', 'academicTerm', 'instructor']);

        if ($request->filled('course_id')) {
            $query->where('course_id', $request->course_id);
        }

        if ($request->filled('academic_term_id')) {
            $query->where('academic_term_id', $request->academic_term_id);
        }

        return $this->success($query->orderBy('section')->paginate($request->input('per_page', 15)), 'Course offerings retrieved successfully.');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'course_id' => ['required', 'exists:courses,id'],
            'academic_term_id' => ['required', 'exists:academic_terms,id'],
            'instructor_id' => ['required', 'exists:users,id'],
            'section' => ['required', 'string'],
            'schedule' => ['nullable', 'string'],
            'room' => ['nullable', 'string'],
            'capacity' => ['nullable', 'integer', 'min:1'],
            'status' => ['required', 'in:OPEN,CLOSED,DRAFT'],
        ]);

        $offering = CourseOffering::create($validated);

        return $this->success($offering->load(['course', 'academicTerm', 'instructor']), 'Course offering created successfully.', 201);
    }

    public function show(CourseOffering $courseOffering)
    {
        return $this->success($courseOffering->load(['course', 'academicTerm', 'instructor']), 'Course offering retrieved successfully.');
    }

    public function update(Request $request, CourseOffering $courseOffering)
    {
        $validated = $request->validate([
            'course_id' => ['sometimes', 'exists:courses,id'],
            'academic_term_id' => ['sometimes', 'exists:academic_terms,id'],
            'instructor_id' => ['sometimes', 'exists:users,id'],
            'section' => ['sometimes', 'string'],
            'schedule' => ['nullable', 'string'],
            'room' => ['nullable', 'string'],
            'capacity' => ['nullable', 'integer', 'min:1'],
            'status' => ['sometimes', 'in:OPEN,CLOSED,DRAFT'],
        ]);

        $courseOffering->update($validated);

        return $this->success($courseOffering->load(['course', 'academicTerm', 'instructor']), 'Course offering updated successfully.');
    }

    public function destroy(CourseOffering $courseOffering)
    {
        $courseOffering->delete();

        return $this->success(null, 'Course offering deleted successfully.', 204);
    }

    public function students(CourseOffering $courseOffering)
    {
        $students = $courseOffering->enrollments()->with('student')->get()->map(fn ($enrollment) => $enrollment->student);

        return $this->success($students, 'Students for the course offering retrieved successfully.');
    }
}
