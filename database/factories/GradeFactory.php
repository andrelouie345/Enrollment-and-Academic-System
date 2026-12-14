<?php

namespace Database\Factories;

use App\Models\Enrollment;
use App\Models\Grade;
use Illuminate\Database\Eloquent\Factories\Factory;

class GradeFactory extends Factory
{
    protected $model = Grade::class;

    public function definition(): array
    {
        return [
            'enrollment_id' => Enrollment::factory(),
            'midterm_grade' => $this->faker->randomFloat(2, 50, 95),
            'final_grade' => $this->faker->randomFloat(2, 55, 98),
            'remarks' => $this->faker->randomElement(['PASSED', 'NEEDS IMPROVEMENT', 'EXCELLENT', 'SATISFACTORY']),
        ];
    }
}
