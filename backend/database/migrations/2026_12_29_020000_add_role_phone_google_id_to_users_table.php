<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['customer', 'provider', 'admin', 'management'])->default('customer')->after('name');
            $table->string('phone', 20)->nullable()->after('email');
            $table->string('google_id')->nullable()->unique()->after('phone');
            // Google users have no password
            $table->string('password')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['google_id']);
            $table->dropColumn(['role', 'phone', 'google_id']);
        });
    }
};
