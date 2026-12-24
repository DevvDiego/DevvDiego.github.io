<?php

use App\Http\Resources\UserResource;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PostController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Artisan;

Route::post('/deploy-migrations', function (Request $request) {

    $request->validate([
        "token" => "required|integer|min:10"
    ]);

    if ($request->input('token') !== env('DEPLOY_SECRET')) {
        return response()->json([
            'status' => 'error',
            'message' => 'Not authorized'
        ], 403);
    }

    Artisan::call('migrate', ['--force' => true]);

    return response()->json([
        'status' => 'success',
        'message' => 'Migrations executed',
        'output' => Artisan::output()
    ]);
});

Route::post('/user', function (Request $request) {
    $user = $request->user();
    $token = $user?->currentAccessToken();

    return response()->json([
        'user' => new UserResource($user),
        'expires_at' => $token?->expires_at?->timestamp,
    ]);
})->middleware('auth:sanctum');


Route::post('/login', [AuthController::class, 'login']);

Route::post('/register', [AuthController::class, 'register']);

// lectura
Route::get('/posts', [PostController::class, 'index']);
Route::get('/posts/{post}', [PostController::class, 'show']);

// escritura
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/posts', [PostController::class, 'store']);
    Route::put('/posts/{post}', [PostController::class, 'update']);
    Route::patch('/posts/{post}', [PostController::class, 'update']);
    Route::delete('/posts/{post}', [PostController::class, 'destroy']);
});