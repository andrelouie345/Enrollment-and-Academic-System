<?php

namespace App\Http\Controllers;

class DocsController extends Controller
{
    public function index()
    {
        $spec = [
            'openapi' => '3.0.0',
            'info' => [
                'title' => 'Student Information Management API',
                'version' => '1.0.0',
                'description' => 'REST API for managing students, programs, courses, academic terms, offerings, enrollments, and grades.',
            ],
            'servers' => [[
                'url' => '/api/v1',
                'description' => 'API v1 server',
            ]],
            'paths' => [
                '/auth/login' => [
                    'post' => [
                        'summary' => 'Login user',
                        'responses' => ['200' => ['description' => 'OK']],
                    ],
                ],
                '/students' => [
                    'get' => ['summary' => 'List students'],
                    'post' => ['summary' => 'Create student'],
                ],
                '/students/{id}' => [
                    'get' => ['summary' => 'Retrieve student'],
                    'put' => ['summary' => 'Update student'],
                    'delete' => ['summary' => 'Delete student'],
                ],
                '/programs' => [
                    'get' => ['summary' => 'List programs'],
                    'post' => ['summary' => 'Create program'],
                ],
                '/courses' => [
                    'get' => ['summary' => 'List courses'],
                    'post' => ['summary' => 'Create course'],
                ],
                '/academic-terms' => [
                    'get' => ['summary' => 'List academic terms'],
                    'post' => ['summary' => 'Create academic term'],
                ],
                '/course-offerings' => [
                    'get' => ['summary' => 'List course offerings'],
                    'post' => ['summary' => 'Create course offering'],
                ],
                '/enrollments' => [
                    'get' => ['summary' => 'List enrollments'],
                    'post' => ['summary' => 'Create enrollment'],
                ],
                '/grades' => [
                    'get' => ['summary' => 'List grades'],
                    'post' => ['summary' => 'Create grade'],
                ],
            ],
        ];

        return response()->json($spec);
    }
}
