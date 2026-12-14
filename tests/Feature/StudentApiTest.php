<?php

namespace Tests\Feature;

use App\Models\Program;
use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_student(): void
    {
        $admin = User::factory()->create(['role' => 'ADMIN', 'status' => 'ACTIVE']);
        $program = Program::factory()->create();

        $response = $this->actingAs($admin, 'sanctum')->postJson('/api/v1/students', [
            'student_number' => 'S-1001',
            'first_name' => 'Ana',
            'last_name' => 'Dela Cruz',
            'email' => 'ana@example.com',
            'program_id' => $program->id,
            'year_level' => '1',
            'status' => 'ACTIVE',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true);
    }

    public function test_duplicate_student_number_is_rejected(): void
    {
        $admin = User::factory()->create(['role' => 'ADMIN', 'status' => 'ACTIVE']);
        $program = Program::factory()->create();
        Student::factory()->create(['student_number' => 'S-2002', 'program_id' => $program->id]);

        $response = $this->actingAs($admin, 'sanctum')->postJson('/api/v1/students', [
            'student_number' => 'S-2002',
            'first_name' => 'Maria',
            'last_name' => 'Santos',
            'email' => 'maria@example.com',
            'program_id' => $program->id,
            'year_level' => '2',
            'status' => 'ACTIVE',
        ]);

        $response->assertStatus(422);
    }

    public function test_student_can_only_view_own_profile(): void
    {
        $student = User::factory()->create(['role' => 'STUDENT', 'status' => 'ACTIVE']);
        $otherStudent = User::factory()->create(['role' => 'STUDENT', 'status' => 'ACTIVE']);
        $profile = Student::factory()->create([
            'user_id' => $student->id,
            'program_id' => Program::factory()->create()->id,
            'student_number' => 'S-3001',
        ]);
        $profile2 = Student::factory()->create([
            'user_id' => $otherStudent->id,
            'program_id' => Program::factory()->create()->id,
            'student_number' => 'S-3002',
        ]);

        $this->actingAs($student, 'sanctum')->getJson('/api/v1/students/' . $profile->id)
            ->assertStatus(200);

        $this->actingAs($student, 'sanctum')->getJson('/api/v1/students/' . $profile2->id)
            ->assertStatus(403);
    }
}
