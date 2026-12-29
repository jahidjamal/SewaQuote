<?php

namespace App\Http\Controllers;

use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ServiceRequestController extends Controller
{
    // List only the signed-in customer's own requests, newest first
    public function index(Request $request): JsonResponse
    {
        $requests = $request->user()->serviceRequests()->with('service.category')->latest('id')->get();

        return response()->json(['requests' => $requests]);
    }

    // Save a new request and its answers
    public function store(Request $request): JsonResponse
    {
        $questions = Service::find($request->integer('service_id'))?->questions ?? [];

        $data = $request->validate([
            'service_id' => ['required', 'integer', Rule::exists('services', 'id')->where('is_active', true)],
            'description' => ['required', 'string', 'max:1000'],
            'urgency' => ['required', 'in:normal,urgent,emergency'],
            'preferred_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'time_slot' => ['required', 'in:morning,afternoon,evening'],
            'district' => ['required', 'string', 'max:100'],
            'municipality' => ['required', 'string', 'max:100'],
            'ward' => ['required', 'integer', 'between:1,35'],
            'street' => ['nullable', 'string', 'max:255'],
            'answers' => ['nullable', 'array'],
            ...$this->answerRules($questions),
        ], [
            'answers.*.required' => 'Please answer this question.',
            'answers.*.in' => 'Choose one of the options.',
        ], ['service_id' => 'service', 'answers.*' => 'answer']);

        // Skip optional questions that were left empty
        $answers = array_filter($data['answers'] ?? [], fn ($answer) => $answer !== null);

        // Save the request and its answers together, or save nothing
        $serviceRequest = DB::transaction(function () use ($request, $data, $answers) {
            $serviceRequest = $request->user()->serviceRequests()->create(Arr::except($data, 'answers'));

            foreach ($answers as $questionId => $answer) {
                $serviceRequest->answers()->create(['question_id' => $questionId, 'answer' => $answer]);
            }

            return $serviceRequest;
        });

        return response()->json(['request' => $serviceRequest->load('service.category', 'answers')], 201);
    }

    // The questions are in the database, so their rules are made here for each service
    private function answerRules(iterable $questions): array
    {
        $rules = [];

        foreach ($questions as $question) {
            $rules["answers.{$question->id}"] = [
                $question->required ? 'required' : 'nullable',
                ...match ($question->type) {
                    'choice' => ['string', Rule::in($question->options)],
                    'number' => ['integer', 'between:1,100'],
                    default => ['string', 'max:255'],
                },
            ];
        }

        return $rules;
    }
}
