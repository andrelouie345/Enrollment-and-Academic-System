<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class CourseController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $query = Course::query();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('course_code', 'like', "%{$search}%")
                  ->orWhere('course_title', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return $this->success($query->orderBy('course_title')->paginate($request->input('per_page', 15)), 'Courses retrieved successfully.');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'course_code' => ['required', 'string', 'unique:courses,course_code'],
            'course_title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'units' => ['required', 'integer', 'min:1'],
            'status' => ['required', 'in:ACTIVE,INACTIVE'],
        ]);

        $course = Course::create($validated);

        return $this->success($course, 'Course created successfully.', 201);
    }

    public function show(Course $course)
    {
        return $this->success($course, 'Course retrieved successfully.');
    }

    public function update(Request $request, Course $course)
    {
        $validated = $request->validate([
            'course_code' => ['sometimes', 'string', 'unique:courses,course_code,' . $course->id],
            'course_title' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'units' => ['sometimes', 'integer', 'min:1'],
            'status' => ['sometimes', 'in:ACTIVE,INACTIVE'],
        ]);

        $course->update($validated);

        return $this->success($course, 'Course updated successfully.');
    }

    public function destroy(Course $course)
    {
        $course->delete();

        return $this->success(null, 'Course deleted successfully.', 204);
    }
}
