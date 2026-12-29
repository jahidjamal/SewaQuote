<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\GoogleTokenVerifier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    private const PHONE_RULES = ['nullable', 'regex:/^(\+977)?9[78]\d{8}$/'];

    // Create a new customer or provider account
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'role' => ['required', 'in:customer,provider'],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users'],
            'phone' => self::PHONE_RULES,
            'password' => ['required', 'string', 'confirmed', 'min:8', 'max:72', 'regex:/[a-zA-Z]/', 'regex:/[0-9]/'],
        ]);

        return $this->userWithToken(User::create($data), 201);
    }

    // Check the email and password, then give a token
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();

        // The same message for both mistakes, so nobody can find out which emails exist
        if (! $user || ! $user->password || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Wrong email or password.'], 401);
        }

        return $this->userWithToken($user);
    }

    // Sign in with the token that the Google button gives to React
    public function google(Request $request, GoogleTokenVerifier $verifier): JsonResponse
    {
        abort_unless(config('services.google.client_id'), 503, 'Google Sign-In is not set up yet.');

        $data = $request->validate([
            'credential' => ['required', 'string'],
            'role' => ['nullable', 'in:customer,provider'],
            'phone' => self::PHONE_RULES,
        ]);

        $googleUser = $verifier->verify($data['credential']);
        if (! $googleUser) {
            return response()->json(['message' => 'Google Sign-In failed. Please try again.'], 401);
        }

        $user = User::where('google_id', $googleUser->sub)->first();
        if ($user) {
            return $this->userWithToken($user);
        }

        // Do not join accounts automatically, because we never checked who owns the first one
        if (User::where('email', $googleUser->email)->exists()) {
            return response()->json(['message' => 'This email already has an account. Sign in with your password.'], 409);
        }

        // A new Google user must choose a role first
        if (empty($data['role'])) {
            return response()->json(['needs_profile' => true]);
        }

        $user = User::create([
            'name' => $googleUser->name ?? $googleUser->email,
            'email' => $googleUser->email,
            'google_id' => $googleUser->sub,
            'role' => $data['role'],
            'phone' => $data['phone'] ?? null,
        ]);

        return $this->userWithToken($user, 201);
    }

    // Return the signed-in user
    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $request->user()]);
    }

    // Delete the current token, so it stops working
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out.']);
    }

    private function userWithToken(User $user, int $status = 200): JsonResponse
    {
        return response()->json([
            'user' => $user,
            'token' => $user->createToken('web')->plainTextToken,
        ], $status);
    }
}
