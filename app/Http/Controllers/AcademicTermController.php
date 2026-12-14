<?php

namespace App\Http\Controllers;

use App\Models\AcademicTerm;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class AcademicTermController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $query = AcademicTerm::query();

        if ($request->filled('search')) {
            $query->where('academic_year', 'like', "%{$request->search}%");
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return $this->success($query->orderBy('start_date', 'desc')->paginate($request->input('per_page', 15)), 'Academic terms retrieved successfully.');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'academic_year' => ['required', 'string'],
            'semester' => ['required', 'in:1ST,2ND,SUMMER'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'status' => ['required', 'in:ACTIVE,CLOSED'],
        ]);

        $term = AcademicTerm::create($validated);

        return $this->success($term, 'Academic term created successfully.', 201);
    }

    public function show(AcademicTerm $academicTerm)
    {
        return $this->success($academicTerm, 'Academic term retrieved successfully.');
    }

    public function update(Request $request, AcademicTerm $academicTerm)
    {
        $validated = $request->validate([
            'academic_year' => ['sometimes', 'string'],
            'semester' => ['sometimes', 'in:1ST,2ND,SUMMER'],
            'start_date' => ['sometimes', 'date'],
            'end_date' => ['sometimes', 'date', 'after_or_equal:start_date'],
            'status' => ['sometimes', 'in:ACTIVE,CLOSED'],
        ]);

        $academicTerm->update($validated);

        return $this->success($academicTerm, 'Academic term updated successfully.');
    }

    public function destroy(AcademicTerm $academicTerm)
    {
        $academicTerm->delete();

        return $this->success(null, 'Academic term deleted successfully.', 204);
    }
}
