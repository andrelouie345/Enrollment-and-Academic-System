<?php

namespace Database\Factories;

use App\Models\Program;
use Illuminate\Database\Eloquent\Factories\Factory;

class ProgramFactory extends Factory
{
    protected $model = Program::class;

    public function definition(): array
    {
        $programs = [
            [
                'code'        => 'BSIT',
                'name'        => 'Bachelor of Science in Information Technology',
                'description' => 'The Bachelor of Science in Information Technology program prepares students to design, implement, and manage technology solutions that support business and organizational needs. The curriculum covers software development, networking, database administration, and systems analysis. Students engage in hands-on projects and industry-aligned coursework that build the practical skills needed for careers in IT support, web development, and enterprise systems management.',
            ],
            [
                'code'        => 'BSCS',
                'name'        => 'Bachelor of Science in Computer Science',
                'description' => 'The Bachelor of Science in Computer Science program provides a rigorous foundation in computational theory, algorithm design, and software engineering. Students develop expertise in areas such as artificial intelligence, machine learning, operating systems, and programming languages. The program combines theoretical depth with applied research opportunities, equipping graduates for careers in software development, systems research, and advanced computing fields.',
            ],
            [
                'code'        => 'BSBA',
                'name'        => 'Bachelor of Science in Business Administration',
                'description' => 'The Bachelor of Science in Business Administration program trains students in the core disciplines of modern business, including management, finance, marketing, and operations. Emphasis is placed on leadership, strategic thinking, and ethical decision-making in local and global business environments. Graduates are equipped to pursue careers in corporate management, entrepreneurship, consulting, and public administration.',
            ],
            [
                'code'        => 'ABPSY',
                'name'        => 'Bachelor of Arts in Psychology',
                'description' => 'The Bachelor of Arts in Psychology program explores the scientific study of human behavior, cognition, and mental processes. Students gain a broad understanding of psychological theories, research methods, and practical applications across clinical, educational, and organizational settings. The program fosters critical thinking and empathy, preparing graduates for careers in counseling, human resources, social services, and further studies in graduate psychology.',
            ],
            [
                'code'        => 'BSED',
                'name'        => 'Bachelor of Secondary Education',
                'description' => 'The Bachelor of Secondary Education program develops future high school teachers who are equipped with strong content knowledge, pedagogical skills, and a commitment to learner-centered education. The curriculum integrates discipline-specific courses with professional education subjects and immersive field study experiences. Graduates are prepared to sit for the Licensure Examination for Teachers and contribute meaningfully to secondary education in the Philippines.',
            ],
        ];

        $selected = $this->faker->randomElement($programs);

        return [
            'code'        => $selected['code'] . '-' . $this->faker->unique()->numerify('###'),
            'name'        => $selected['name'],
            'description' => $selected['description'],
            'status'      => 'ACTIVE',
        ];
    }
}
