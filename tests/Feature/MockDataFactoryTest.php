<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Program;
use App\Models\User;
use Tests\TestCase;

class MockDataFactoryTest extends TestCase
{
    public function test_factory_data_uses_filipino_style_names_and_valid_descriptions(): void
    {
        $user = User::factory()->make();

        $this->assertMatchesRegularExpression('/^[A-Z][a-z]+(?: [A-Z][a-z]+){1,3}$/', $user->name);
        $this->assertMatchesRegularExpression('/@(?:gmail\.com|yahoo\.com|(?:[a-z0-9.-]+\.)?edu\.ph)$/i', $user->email);

        $program = Program::factory()->make();
        $this->assertGreaterThan(15, str_word_count($program->description));
        $this->assertMatchesRegularExpression('/[.!?]$/', $program->description);
        $this->assertNotSame('Lorem ipsum', strtolower($program->description));

        $course = Course::factory()->make();
        $this->assertGreaterThan(15, str_word_count($course->description));
        $this->assertMatchesRegularExpression('/[.!?]$/', $course->description);
        $this->assertNotSame('Lorem ipsum', strtolower($course->description));
    }
}
