<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    // One made-up user for each role, only for testing on your own computer
    private const TEST_PASSWORD = 'SewaTest123';

    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            return;
        }

        foreach (['customer', 'provider', 'admin', 'management'] as $role) {
            User::firstOrCreate(
                ['email' => "{$role}@sewaquote.test"],
                ['name' => 'Demo '.ucfirst($role), 'role' => $role, 'password' => self::TEST_PASSWORD],
            );
        }
    }
}
