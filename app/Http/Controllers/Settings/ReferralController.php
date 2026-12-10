<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Services\ReferralService;
use App\Models\Referral;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReferralController extends Controller
{
    public function __construct(private ReferralService $service) {}

    /**
     * The user's referral link and the people who joined through it.
     */
    public function edit(Request $request): Response
    {
        $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $perPage = $request->integer('per_page', 20);

        $referrals = $this->service
            ->mine($request->user(), $perPage);

        return Inertia::render('settings/referrals', [
            'referralLink' => route('register', ['ref' => $request->user()->id]),
            'perPage' => $perPage,
            'referrals' => $referrals
                ->getCollection()
                ->map(fn (Referral $referral) => [
                    'id' => $referral->id,
                    'referredName' => $referral->referred?->name,
                    'createdAt' => $referral->created_at->toIso8601String(),
                ]),
            'meta' => [
                'currentPage' => $referrals->currentPage(),
                'lastPage' => $referrals->lastPage(),
                'total' => $referrals->total(),
            ],
        ]);
    }
}
