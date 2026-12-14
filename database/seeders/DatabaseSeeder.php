<?php

namespace Database\Seeders;

use App\Models\AcademicTerm;
use App\Models\Course;
use App\Models\CourseOffering;
use App\Models\Enrollment;
use App\Models\Grade;
use App\Models\Program;
use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::factory()->create([
            'name' => 'System Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('admin123'),
            'role' => 'ADMIN',
            'status' => 'ACTIVE',
        ]);

        User::factory()->create([
            'name' => 'Maria Santos',
            'email' => 'maria.santos@gmail.com',
            'password' => Hash::make('admin123'),
            'role' => 'ADMIN',
            'status' => 'ACTIVE',
        ]);

        User::factory()->create([
            'name' => 'Rhea Dela Cruz',
            'email' => 'rhea.delacruz@registrar.edu.ph',
            'password' => Hash::make('registrar123'),
            'role' => 'REGISTRAR',
            'status' => 'ACTIVE',
        ]);

        User::factory()->create([
            'name' => 'Miguel Bautista',
            'email' => 'miguel.bautista@instructor.edu.ph',
            'password' => Hash::make('instructor123'),
            'role' => 'INSTRUCTOR',
            'status' => 'ACTIVE',
        ]);

        User::factory()->create([
            'name' => 'Alyssa Ramos',
            'email' => 'alyssa.ramos@student.edu.ph',
            'password' => Hash::make('student123'),
            'role' => 'STUDENT',
            'status' => 'ACTIVE',
        ]);

        User::factory()->create([
            'name' => 'Juan Santos',
            'email' => 'juan.santos@student.edu.ph',
            'password' => Hash::make('student123'),
            'role' => 'STUDENT',
            'status' => 'ACTIVE',
        ]);

        $programs = Program::factory()->count(3)->create();

        foreach ($programs as $program) {
            Student::factory()->count(30)->create(['program_id' => $program->id]);
        }

        Course::factory()->count(20)->create();
        AcademicTerm::factory()->count(2)->create();

        $courses = Course::all();
        $terms = AcademicTerm::all();
        $instructors = User::where('role', 'INSTRUCTOR')->get();

        foreach ($terms as $term) {
            foreach ($courses->take(10) as $course) {
                CourseOffering::factory()->create([
                    'course_id' => $course->id,
                    'academic_term_id' => $term->id,
                    'instructor_id' => $instructors->random()->id,
                ]);
            }
        }

        $students = Student::all();
        $offerings = CourseOffering::all();

        foreach ($students as $student) {
            $selectedOfferings = $offerings->random(min(3, $offerings->count()));

            foreach ($selectedOfferings as $offering) {
                $enrollment = Enrollment::create([
                    'student_id' => $student->id,
                    'course_offering_id' => $offering->id,
                    'enrollment_date' => now()->format('Y-m-d'),
                    'status' => 'ENROLLED',
                ]);

                if (random_int(0, 1) === 1) {
                    Grade::create([
                        'enrollment_id' => $enrollment->id,
                        'midterm_grade' => rand(50, 95),
                        'final_grade' => rand(55, 98),
                        'remarks' => ['PASSED', 'SATISFACTORY', 'EXCELLENT'][array_rand(['PASSED', 'SATISFACTORY', 'EXCELLENT'])],
                    ]);
                }
            }
        }
    }
}
