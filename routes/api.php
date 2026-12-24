<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ChatController;
use App\Http\Controllers\Api\EmergencyRequestController;
use App\Http\Controllers\Api\ExportController;
use App\Http\Controllers\Api\ResourceController;
use App\Http\Controllers\Api\SystemController;
use App\Http\Controllers\Api\TtsController;
use Illuminate\Support\Facades\Route;

// API ULIN (Kota Samarinda) - Native Laravel 13
Route::get('/health', [SystemController::class, 'health']);
Route::get('/stats', [SystemController::class, 'stats']);
Route::post('/reset', [SystemController::class, 'reset']);
Route::post('/chat', ChatController::class);
Route::get('/tts/status', [TtsController::class, 'status']);
Route::post('/tts', [TtsController::class, 'synthesize']);

// Autentikasi (Email/Username + Password, Register, Google/Facebook Quick Login)
Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/social', [AuthController::class, 'social']);
    Route::post('/logout', [AuthController::class, 'logout']);
});

// Admin ULIN Panel (Khusus Admin ULIN / Koordinator)
Route::prefix('admin')->group(function () {
    Route::get('/overview', [AdminController::class, 'overview']);
    Route::get('/users', [AdminController::class, 'users']);
    Route::post('/users', [AdminController::class, 'storeUser']);
    Route::patch('/users/{id}', [AdminController::class, 'updateUser']);
    Route::delete('/users/{id}', [AdminController::class, 'destroyUser']);
});

Route::get('/requests', [EmergencyRequestController::class, 'index']);
Route::post('/requests', [EmergencyRequestController::class, 'store']);
Route::get('/requests/{id}', [EmergencyRequestController::class, 'show']);
Route::post('/requests/{id}/transition', [EmergencyRequestController::class, 'transition']);

Route::get('/resources', [ResourceController::class, 'index']);
Route::patch('/resources/{id}', [ResourceController::class, 'update']);

// Ekspor CSV Resmi (utf-8 BOM)
Route::get('/export/requests.csv', [ExportController::class, 'requestsCsv']);
Route::get('/export/audit.csv', [ExportController::class, 'auditCsv']);
