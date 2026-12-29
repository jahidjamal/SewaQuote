<?php

namespace Tests\Feature;

use App\Models\Service;
use App\Models\ServiceRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ServiceRequestTest extends TestCase
{
    use RefreshDatabase;

    // Add the categories and the four test users before each test
    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function form(array $changes = []): array
    {
        $service = Service::where('name', 'Light fixture repair')->first();
        [$fixture, $count, $wiring, $part] = $service->questions->pluck('id');

        return [
            'service_id' => $service->id,
            'description' => 'The bulb flickers.',
            'urgency' => 'urgent',
            'preferred_date' => today()->toDateString(),
            'time_slot' => 'morning',
            'district' => 'Kathmandu',
            'municipality' => 'Kathmandu',
            'ward' => 10,
            'answers' => [$fixture => 'Bulb holder', $count => 2, $wiring => 'Yes', $part => 'No'],
            ...$changes,
        ];
    }

    private function signInAs(string $role): User
    {
        $user = User::where('role', $role)->first();
        $this->actingAs($user, 'sanctum');

        return $user;
    }

    public function test_everyone_can_see_the_five_categories(): void
    {
        $this->getJson('/api/services')->assertOk()->assertJsonCount(5, 'categories');
    }

    public function test_running_the_seeder_twice_makes_no_copies(): void
    {
        $this->seed();
        $this->assertSame(10, Service::count());
        $this->assertSame(4, User::count());
    }

    public function test_a_customer_can_make_a_request(): void
    {
        $customer = $this->signInAs('customer');

        $this->postJson('/api/requests', $this->form())
            ->assertCreated()
            ->assertJsonPath('request.status', 'submitted')
            ->assertJsonCount(4, 'request.answers');

        $this->assertSame($customer->id, ServiceRequest::first()->customer_id);
    }

    public function test_bad_details_and_answers_are_refused(): void
    {
        $this->signInAs('customer');
        $form = $this->form();
        $ids = array_keys($form['answers']);

        $this->postJson('/api/requests', [...$form, 'preferred_date' => today()->subDay()->toDateString()])
            ->assertJsonValidationErrors('preferred_date');

        $this->postJson('/api/requests', [...$form, 'answers' => [$ids[0] => 'Spaceship', $ids[1] => 0]])
            ->assertJsonValidationErrors(["answers.{$ids[0]}", "answers.{$ids[1]}", "answers.{$ids[2]}"]);

        $this->postJson('/api/requests', [])->assertJsonValidationErrors(['service_id', 'description', 'ward']);

        $this->assertSame(0, ServiceRequest::count());
    }

    public function test_answers_to_other_questions_are_not_saved(): void
    {
        $this->signInAs('customer');
        $form = $this->form();

        $this->postJson('/api/requests', [...$form, 'answers' => $form['answers'] + [9999 => 'x']])
            ->assertCreated()->assertJsonCount(4, 'request.answers');
    }

    public function test_customers_see_only_their_own_requests(): void
    {
        $this->signInAs('customer');
        $this->postJson('/api/requests', $this->form())->assertCreated();
        $this->getJson('/api/requests')->assertJsonCount(1, 'requests');

        $this->actingAs(User::factory()->create(), 'sanctum');
        $this->getJson('/api/requests')->assertJsonCount(0, 'requests');
    }

    public function test_other_roles_cannot_make_requests(): void
    {
        foreach (['provider', 'admin', 'management'] as $role) {
            $this->signInAs($role);
            $this->postJson('/api/requests', $this->form())->assertForbidden();
        }
    }
}
