<?php

namespace App\Http\Controllers;

use App\Http\Services\OnboardingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OnboardingController extends Controller
{
    public function __construct(private OnboardingService $service) {}

    /**
     * Note that the user installed the app.
     */
    public function recordPwaInstalled(Request $request): JsonResponse
    {
        $user = $this->service
            ->recordPwaInstalled($request->user());

        return response()->json([
            'pwaInstalledAt' => $user->pwa_installed_at->toIso8601String(),
        ]);
    }
}
