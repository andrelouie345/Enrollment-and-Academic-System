<?php

namespace Database\Factories;

use App\Models\AcademicTerm;
use Illuminate\Database\Eloquent\Factories\Factory;

class AcademicTermFactory extends Factory
{
    protected $model = AcademicTerm::class;

    public function definition(): array
    {
        $start = $this->faker->dateTimeBetween('-2 years', '+1 years');
        $end = (clone $start)->modify('+4 months');

        return [
            'academic_year' => $this->faker->randomElement(['2024-2025', '2025-2026']),
            'semester' => $this->faker->randomElement(['1ST', '2ND', 'SUMMER']),
            'start_date' => $start->format('Y-m-d'),
            'end_date' => $end->format('Y-m-d'),
            'status' => 'ACTIVE',
        ];
    }
}
