<?php

namespace App\Http\Controllers;

use App\Http\Resources\TokenResource;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{

    public function login(Request $request)
    {

        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        if (!Auth::attempt($request->only('email', 'password'))) {

            return response()->json([
                'status' => 'error',
                'message' => 'Incorrect credentials'
            ], 401);

        }

        $user = User::query()->where('email', $request->email)->firstOrFail();
        $newToken = $user->createToken('auth_token', ['*'], now()->addHours(12));

        return response()->json([
            'status' => 'success',
            'message' => 'Login successfull',
            'token' => new TokenResource($newToken),
            'user' => new UserResource($user),
        ]);
    }

    public function register(Request $request)
    {

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
        ]);

        // Create user in the db
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
        ]);

        $newToken = $user->createToken('auth_token', ['*'], now()->addHours(12));

        return response()->json([
            'status' => 'success',
            'message' => 'Usuario registrado exitosamente',
            'token' => new TokenResource($newToken),
            'user' => new UserResource($user),
        ], 201);
    }

}
