<?php

namespace App\Http\Controllers;

use App\Models\Program;
use App\Models\Student;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class StudentController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $query = Student::with('program');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('student_number', 'like', "%{$search}%")
                  ->orWhere('first_name', 'like', "%{$search}%")
                  ->orWhere('last_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($request->filled('program_id')) {
            $query->where('program_id', $request->program_id);
        }

        if ($request->filled('year_level')) {
            $query->where('year_level', $request->year_level);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('sort')) {
            $sort = $request->sort;
            $direction = $request->input('direction', 'asc');
            $query->orderBy($sort, $direction);
        } else {
            $query->latest();
        }

        $perPage = (int) $request->input('per_page', 15);
        $students = $query->paginate($perPage);

        return $this->success([
            'items' => $students->items(),
            'pagination' => [
                'current_page' => $students->currentPage(),
                'per_page' => $students->perPage(),
                'total' => $students->total(),
                'last_page' => $students->lastPage(),
            ],
        ], 'Students retrieved successfully.');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'student_number' => ['required', 'string', 'unique:students,student_number'],
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'middle_name' => ['nullable', 'string', 'max:255'],
            'suffix' => ['nullable', 'string', 'max:20'],
            'birth_date' => ['nullable', 'date'],
            'email' => ['nullable', 'email', 'max:255'],
            'contact_number' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string'],
            'program_id' => ['required', 'exists:programs,id'],
            'year_level' => ['required', 'in:1,2,3,4,5'],
            'status' => ['required', 'in:ACTIVE,INACTIVE,GRADUATED,DROPPED'],
        ]);

        $student = Student::create($validated);

        return $this->success($student->load('program'), 'Student created successfully.', 201);
    }

    public function show(Student $student)
    {
        $user = Auth::user();

        if ($user && $user->role === 'STUDENT' && $user->id !== $student->user_id && $user->id !== $student->id) {
            return $this->error('You are not authorized to access this student record.', null, 403);
        }

        return $this->success($student->load(['program', 'user']), 'Student retrieved successfully.');
    }

    public function update(Request $request, Student $student)
    {
        $validated = $request->validate([
            'student_number' => ['sometimes', 'string', 'unique:students,student_number,' . $student->id],
            'first_name' => ['sometimes', 'string', 'max:255'],
            'last_name' => ['sometimes', 'string', 'max:255'],
            'middle_name' => ['nullable', 'string', 'max:255'],
            'suffix' => ['nullable', 'string', 'max:20'],
            'birth_date' => ['nullable', 'date'],
            'email' => ['nullable', 'email', 'max:255'],
            'contact_number' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string'],
            'program_id' => ['sometimes', 'exists:programs,id'],
            'year_level' => ['sometimes', 'in:1,2,3,4,5'],
            'status' => ['sometimes', 'in:ACTIVE,INACTIVE,GRADUATED,DROPPED'],
        ]);

        $student->update($validated);

        return $this->success($student->load('program'), 'Student updated successfully.');
    }

    public function destroy(Student $student)
    {
        $student->delete();

        return $this->success(null, 'Student deleted successfully.', 204);
    }

    public function academicRecord(Student $student)
    {
        $user = Auth::user();

        if ($user && $user->role === 'STUDENT' && $user->id !== $student->user_id && $user->id !== $student->id) {
            return $this->error('You are not authorized to view this academic record.', null, 403);
        }

        $record = [];
        foreach ($student->enrollments()->with(['courseOffering.academicTerm', 'courseOffering.course', 'grade'])->get() as $enrollment) {
            $termKey = $enrollment->courseOffering->academicTerm->academic_year . ' - ' . $enrollment->courseOffering->academicTerm->semester;
            $record[$termKey][] = [
                'course' => $enrollment->courseOffering->course,
                'enrollment' => $enrollment,
                'grade' => $enrollment->grade,
            ];
        }

        return $this->success($record, 'Academic record retrieved successfully.');
    }
}
