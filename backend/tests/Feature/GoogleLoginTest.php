<?php

namespace Tests\Feature;

use App\Models\User;
use Firebase\JWT\JWT;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GoogleLoginTest extends TestCase
{
    use RefreshDatabase;

    private $key;

    // Make our own key pair and pretend that it is Google's
    protected function setUp(): void
    {
        parent::setUp();
        config(['services.google.client_id' => 'our-app']);

        $this->key = openssl_pkey_new(['private_key_bits' => 2048]);
        $rsa = openssl_pkey_get_details($this->key)['rsa'];

        Http::preventStrayRequests();
        Http::fake(['www.googleapis.com/*' => Http::response(['keys' => [[
            'kty' => 'RSA', 'alg' => 'RS256', 'use' => 'sig', 'kid' => 'test',
            'n' => JWT::urlsafeB64Encode($rsa['n']), 'e' => JWT::urlsafeB64Encode($rsa['e']),
        ]]])]);
    }

    private function credential(array $changes = [], $key = null): string
    {
        return JWT::encode([
            'iss' => 'https://accounts.google.com', 'aud' => 'our-app', 'sub' => 'google-1', 'exp' => time() + 600,
            'email' => 'new@example.com', 'email_verified' => true, 'name' => 'New User', ...$changes,
        ], $key ?? $this->key, 'RS256', 'test');
    }

    public function test_a_new_user_chooses_a_role_and_can_sign_in_again(): void
    {
        $this->postJson('/api/auth/google', ['credential' => $this->credential()])
            ->assertOk()->assertExactJson(['needs_profile' => true]);
        $this->assertSame(0, User::count());

        $this->postJson('/api/auth/google', ['credential' => $this->credential(), 'role' => 'provider'])
            ->assertCreated()->assertJsonPath('user.role', 'provider');

        $this->postJson('/api/auth/google', ['credential' => $this->credential()])
            ->assertOk()->assertJsonStructure(['token']);
        $this->assertSame(1, User::count());
    }

    public function test_fake_tokens_are_refused(): void
    {
        $bad = [
            'another app' => $this->credential(['aud' => 'other-app']),
            'expired' => $this->credential(['exp' => time() - 600]),
            'not from Google' => $this->credential(['iss' => 'https://example.com']),
            'unverified email' => $this->credential(['email_verified' => false]),
            'wrong signature' => $this->credential([], openssl_pkey_new(['private_key_bits' => 2048])),
            'not a token' => 'hello',
        ];

        foreach ($bad as $credential) {
            $this->postJson('/api/auth/google', ['credential' => $credential, 'role' => 'customer'])->assertUnauthorized();
        }
    }

    public function test_google_cannot_take_over_a_password_account_or_make_an_admin(): void
    {
        $this->postJson('/api/auth/google', ['credential' => $this->credential(), 'role' => 'admin'])
            ->assertJsonValidationErrors('role');

        User::factory()->create(['email' => 'new@example.com']);
        $this->postJson('/api/auth/google', ['credential' => $this->credential(), 'role' => 'customer'])->assertConflict();
    }

    public function test_a_google_user_cannot_use_password_login(): void
    {
        User::factory()->create(['email' => 'new@example.com', 'password' => null]);

        $this->postJson('/api/auth/login', ['email' => 'new@example.com', 'password' => 'anything'])->assertUnauthorized();
    }
}
