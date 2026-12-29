<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->constrained('users');
            $table->foreignId('service_id')->constrained();
            $table->text('description');
            $table->enum('urgency', ['normal', 'urgent', 'emergency']);
            $table->date('preferred_date');
            $table->enum('time_slot', ['morning', 'afternoon', 'evening']);
            $table->string('district');
            $table->string('municipality');
            $table->unsignedTinyInteger('ward');
            $table->string('street')->nullable();
            $table->string('status')->default('submitted');
            $table->timestamps();
        });

        // The customer's answers to the service's own questions
        Schema::create('request_answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('request_id')->constrained('service_requests')->cascadeOnDelete();
            $table->foreignId('question_id')->constrained('service_questions');
            $table->string('answer');
            $table->timestamps();
            $table->unique(['request_id', 'question_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('request_answers');
        Schema::dropIfExists('service_requests');
    }
};
