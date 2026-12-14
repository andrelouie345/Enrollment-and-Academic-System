<?php

namespace App\Http\Controllers;

use App\Models\Program;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class ProgramController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $query = Program::query();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('code', 'like', "%{$search}%")
                  ->orWhere('name', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return $this->success($query->orderBy('name')->paginate($request->input('per_page', 15)), 'Programs retrieved successfully.');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'unique:programs,code'],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'status' => ['required', 'in:ACTIVE,INACTIVE'],
        ]);

        $program = Program::create($validated);

        return $this->success($program, 'Program created successfully.', 201);
    }

    public function show(Program $program)
    {
        return $this->success($program, 'Program retrieved successfully.');
    }

    public function update(Request $request, Program $program)
    {
        $validated = $request->validate([
            'code' => ['sometimes', 'string', 'unique:programs,code,' . $program->id],
            'name' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'status' => ['sometimes', 'in:ACTIVE,INACTIVE'],
        ]);

        $program->update($validated);

        return $this->success($program, 'Program updated successfully.');
    }

    public function destroy(Program $program)
    {
        $program->delete();

        return $this->success(null, 'Program deleted successfully.', 204);
    }
}
