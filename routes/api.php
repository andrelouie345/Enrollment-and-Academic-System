<?php

use App\Http\Controllers\AcademicTermController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CourseController;
use App\Http\Controllers\CourseOfferingController;
use App\Http\Controllers\DocsController;
use App\Http\Controllers\EnrollmentController;
use App\Http\Controllers\GradeController;
use App\Http\Controllers\ProgramController;
use App\Http\Controllers\StudentController;
use Illuminate\Support\Facades\Route;

Route::get('/docs', [DocsController::class, 'index']);

Route::prefix('v1')->group(function () {
    Route::post('/auth/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        Route::apiResource('students', StudentController::class);
        Route::apiResource('programs', ProgramController::class);
        Route::apiResource('courses', CourseController::class);
        Route::apiResource('academic-terms', AcademicTermController::class);
        Route::apiResource('course-offerings', CourseOfferingController::class);
        Route::apiResource('enrollments', EnrollmentController::class);
        Route::apiResource('grades', GradeController::class);

        Route::get('/students/{student}/enrollments', [EnrollmentController::class, 'byStudent']);
        Route::get('/students/{student}/grades', [GradeController::class, 'byStudent']);
        Route::get('/students/{student}/academic-record', [StudentController::class, 'academicRecord']);
        Route::get('/course-offerings/{courseOffering}/students', [CourseOfferingController::class, 'students']);
    });
});
