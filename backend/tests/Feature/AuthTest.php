<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private array $form = [
        'role' => 'customer',
        'name' => 'Test Customer',
        'email' => 'test@example.com',
        'phone' => '9812345678',
        'password' => 'Test12345',
        'password_confirmation' => 'Test12345',
    ];

    public function test_a_customer_can_register(): void
    {
        $this->postJson('/api/auth/register', $this->form)
            ->assertCreated()
            ->assertJsonPath('user.role', 'customer')
            ->assertJsonStructure(['token'])
            ->assertJsonMissingPath('user.password');

        // The saved password must be hashed
        $this->assertNotSame('Test12345', User::first()->password);
    }

    public function test_nobody_can_register_as_admin_or_management(): void
    {
        foreach (['admin', 'management'] as $role) {
            $this->postJson('/api/auth/register', [...$this->form, 'role' => $role])->assertJsonValidationErrors('role');
        }
    }

    public function test_bad_register_details_are_refused(): void
    {
        User::factory()->create(['email' => 'test@example.com']);

        $this->postJson('/api/auth/register', [...$this->form, 'phone' => '123', 'password' => 'short'])
            ->assertJsonValidationErrors(['email', 'phone', 'password']);
    }

    public function test_login_me_and_logout(): void
    {
        User::factory()->create(['email' => 'test@example.com', 'password' => 'Test12345']);

        $token = $this->postJson('/api/auth/login', ['email' => 'test@example.com', 'password' => 'Test12345'])
            ->assertOk()->json('token');

        $this->withToken($token)->getJson('/api/auth/me')->assertOk()->assertJsonPath('user.email', 'test@example.com');
        $this->withToken($token)->postJson('/api/auth/logout')->assertOk();

        // The old token no longer works
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/auth/me')->assertUnauthorized();
    }

    public function test_the_sixth_login_attempt_in_a_minute_is_refused(): void
    {
        $wrong = ['email' => 'test@example.com', 'password' => 'wrong'];

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/auth/login', $wrong)->assertUnauthorized();
        }

        $this->postJson('/api/auth/login', $wrong)->assertTooManyRequests();
    }

    public function test_a_user_without_a_token_is_refused(): void
    {
        $this->get('/api/auth/me')->assertUnauthorized();
    }
}
