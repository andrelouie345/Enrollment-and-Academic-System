<?php

namespace Database\Factories;

use App\Models\AcademicTerm;
use App\Models\Course;
use App\Models\CourseOffering;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class CourseOfferingFactory extends Factory
{
    protected $model = CourseOffering::class;

    public function definition(): array
    {
        return [
            'course_id' => Course::factory(),
            'academic_term_id' => AcademicTerm::factory(),
            'instructor_id' => User::factory()->state(['role' => 'INSTRUCTOR']),
            'section' => strtoupper($this->faker->bothify('A-##')),
            'schedule' => 'Mon/Wed 09:00-10:30',
            'room' => 'Room ' . $this->faker->numberBetween(101, 305),
            'capacity' => $this->faker->numberBetween(20, 60),
            'status' => 'OPEN',
        ];
    }
}
