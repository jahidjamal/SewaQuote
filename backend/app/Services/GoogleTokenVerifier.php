<?php

namespace App\Services;

use Firebase\JWT\JWK;
use Firebase\JWT\JWT;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Throwable;

class GoogleTokenVerifier
{
    // Returns the Google user's details, or null if the token is not real
    public function verify(string $token): ?object
    {
        // Google's public keys prove that Google signed the token
        $keys = Cache::remember('google_keys', 3600, fn () => Http::timeout(10)
            ->get('https://www.googleapis.com/oauth2/v3/certs')->throw()->json());

        try {
            // This also checks that the token has not expired
            $user = JWT::decode($token, JWK::parseKeySet($keys));
        } catch (Throwable) {
            return null;
        }

        $isForThisApp = ($user->aud ?? null) === config('services.google.client_id');
        $isFromGoogle = in_array($user->iss ?? null, ['accounts.google.com', 'https://accounts.google.com'], true);
        $emailIsVerified = ($user->email_verified ?? false) === true;

        return $isForThisApp && $isFromGoogle && $emailIsVerified ? $user : null;
    }
}
