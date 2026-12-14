<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect('/api/docs');
})->name('home');

Route::get('/login', function () {
    return response()->json([
        'success' => false,
        'message' => 'This application uses API token authentication. Use POST /api/v1/auth/login to sign in.',
    ], 401);
})->name('login');
