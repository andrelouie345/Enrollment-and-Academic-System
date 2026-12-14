<?php

namespace Database\Factories;

use App\Models\Course;
use Illuminate\Database\Eloquent\Factories\Factory;

class CourseFactory extends Factory
{
    protected $model = Course::class;

    public function definition(): array
    {
        $courses = [
            [
                'code'        => 'PROG',
                'title'       => 'Introduction to Programming',
                'description' => 'This course introduces students to the fundamentals of programming logic, control structures, and problem solving using a modern programming language. Students will practice writing clean, readable code while learning how to design small-scale applications, trace program flow, and debug common software issues. By the end of the course, learners will be able to independently build simple programs that solve real-world computational problems.',
            ],
            [
                'code'        => 'DBS',
                'title'       => 'Database Systems',
                'description' => 'This course covers the principles of relational database design, data normalization, SQL querying, and transaction management. Students will learn to model real-world data using entity-relationship diagrams and implement functional databases that support business processes and information management. Practical exercises include designing schemas, writing complex queries, and managing data integrity across multi-table systems.',
            ],
            [
                'code'        => 'WDEV',
                'title'       => 'Web Development',
                'description' => 'This course covers the core concepts and tools used to create modern, responsive web applications. Students will learn HTML, CSS, and JavaScript for front-end development, as well as the basics of server-side programming, RESTful API integration, and deployment workflows. Emphasis is placed on building user-centered interfaces and understanding the full lifecycle of a web project from design to production.',
            ],
            [
                'code'        => 'DMAT',
                'title'       => 'Discrete Mathematics',
                'description' => 'Discrete Mathematics provides the mathematical foundations essential for computer science, covering topics such as logic, set theory, combinatorics, graph theory, and formal proof techniques. Students develop abstract reasoning and problem-solving skills that underpin algorithm design, data structures, and software correctness. The course bridges theoretical mathematics and practical computing through exercises and proofs relevant to real-world computing problems.',
            ],
            [
                'code'        => 'OS',
                'title'       => 'Operating Systems',
                'description' => 'This course examines the design and functionality of modern operating systems, including process management, memory allocation, file systems, and concurrency. Students will analyze how operating systems mediate hardware resources and support multitasking environments. Topics include scheduling algorithms, deadlock handling, virtual memory, and an introduction to system calls, giving students practical insight into how software interacts with underlying hardware.',
            ],
            [
                'code'        => 'SE',
                'title'       => 'Software Engineering',
                'description' => 'Software Engineering introduces students to the systematic processes and methodologies used to plan, develop, test, and maintain large-scale software systems. The course covers requirements engineering, software design patterns, version control, agile and waterfall development models, and quality assurance practices. Students collaborate on group projects that simulate real-world software development workflows and professional team dynamics.',
            ],
            [
                'code'        => 'HCI',
                'title'       => 'Human-Computer Interaction',
                'description' => 'Human-Computer Interaction explores the principles behind designing intuitive, accessible, and user-friendly digital interfaces. Students study usability evaluation methods, user research techniques, information architecture, and interaction design patterns. The course incorporates hands-on activities such as wireframing, prototyping, and usability testing, preparing students to create technology that genuinely meets the needs and expectations of diverse users.',
            ],
            [
                'code'        => 'ALGO',
                'title'       => 'Algorithms and Complexity',
                'description' => 'This course provides a thorough study of fundamental algorithms and their computational complexity, covering sorting, searching, graph traversal, dynamic programming, and greedy strategies. Students analyze the efficiency of algorithms using asymptotic notation and learn to select appropriate solutions for problems with varying time and space constraints. The course strengthens analytical thinking and prepares students for technical problem-solving in software engineering and computer science research.',
            ],
            [
                'code'        => 'NET',
                'title'       => 'Computer Networking',
                'description' => 'Computer Networking introduces the layered architecture of modern networks, from physical transmission to application-layer protocols. Students explore TCP/IP fundamentals, routing and switching, network security concepts, and the design of local area and wide area networks. Practical lab exercises expose students to packet analysis, network configuration, and troubleshooting, giving them the hands-on skills needed in network administration and IT infrastructure roles.',
            ],
            [
                'code'        => 'DSA',
                'title'       => 'Data Structures and Algorithms',
                'description' => 'This course examines the organization, management, and retrieval of data using fundamental structures such as arrays, linked lists, stacks, queues, trees, and hash tables. Students implement and analyze these structures in code, evaluating their performance trade-offs in terms of time and space complexity. The course equips learners with the foundational skills needed to write efficient programs and succeed in technical software development roles.',
            ],
        ];

        $selected = $this->faker->randomElement($courses);

        return [
            'course_code'  => strtoupper($selected['code']) . '-' . $this->faker->unique()->numerify('###'),
            'course_title' => $selected['title'],
            'description'  => $selected['description'],
            'units'        => $this->faker->randomElement([2, 3, 3, 3, 4]),
            'status'       => 'ACTIVE',
        ];
    }
}
