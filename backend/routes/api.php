<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\ServiceRequestController;
use Illuminate\Support\Facades\Route;

// All of these URLs start with /api

// Anyone can use these. "throttle:5,1,login" means 5 login attempts in 1 minute.
Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:10,1,register');
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:5,1,login');
Route::post('/auth/google', [AuthController::class, 'google'])->middleware('throttle:10,1,google');
Route::get('/services', [ServiceController::class, 'index']);

// Any signed-in user
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
});

// Customers only
Route::middleware(['auth:sanctum', 'role:customer'])->group(function () {
    Route::get('/services/{service}/questions', [ServiceController::class, 'questions']);
    Route::get('/requests', [ServiceRequestController::class, 'index']);
    Route::post('/requests', [ServiceRequestController::class, 'store']);
});
