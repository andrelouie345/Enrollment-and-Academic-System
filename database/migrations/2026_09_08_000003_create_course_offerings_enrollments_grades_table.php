<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('course_offerings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained('courses')->cascadeOnDelete();
            $table->foreignId('academic_term_id')->constrained('academic_terms')->cascadeOnDelete();
            $table->foreignId('instructor_id')->constrained('users')->cascadeOnDelete();
            $table->string('section');
            $table->string('schedule')->nullable();
            $table->string('room')->nullable();
            $table->integer('capacity')->nullable();
            $table->enum('status', ['OPEN', 'CLOSED', 'DRAFT'])->default('OPEN');
            $table->timestamps();
            $table->unique(['course_id', 'academic_term_id', 'section']);
            $table->index(['instructor_id', 'status']);
        });

        Schema::create('enrollments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('course_offering_id')->constrained('course_offerings')->cascadeOnDelete();
            $table->date('enrollment_date');
            $table->enum('status', ['ENROLLED', 'DROPPED', 'WITHDRAWN'])->default('ENROLLED');
            $table->timestamps();
            $table->unique(['student_id', 'course_offering_id']);
            $table->index(['student_id', 'status']);
            $table->index(['course_offering_id', 'status']);
        });

        Schema::create('grades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('enrollment_id')->constrained('enrollments')->cascadeOnDelete();
            $table->decimal('midterm_grade', 5, 2)->nullable();
            $table->decimal('final_grade', 5, 2)->nullable();
            $table->string('remarks')->nullable();
            $table->timestamps();
            $table->unique('enrollment_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('grades');
        Schema::dropIfExists('enrollments');
        Schema::dropIfExists('course_offerings');
    }
};
