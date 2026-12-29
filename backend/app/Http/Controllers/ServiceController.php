<?php

namespace App\Http\Controllers;

use App\Models\Service;
use App\Models\ServiceCategory;
use Illuminate\Http\JsonResponse;

class ServiceController extends Controller
{
    // List the active categories, each with its active services
    public function index(): JsonResponse
    {
        $categories = ServiceCategory::where('is_active', true)
            ->with(['services' => fn ($query) => $query->where('is_active', true)])
            ->get();

        return response()->json(['categories' => $categories]);
    }

    // List the questions for one service
    public function questions(Service $service): JsonResponse
    {
        return response()->json(['questions' => $service->questions]);
    }
}
