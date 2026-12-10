<?php

namespace App\Http\Controllers\Admin;

use App\Events\ReferralAttachedEvent;
use App\Http\Controllers\Controller;
use App\Http\Services\ReferralService;
use App\Models\Referral;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AdminReferralController extends Controller
{
    public function __construct(private ReferralService $service) {}

    /**
     * Totals, a leaderboard of top referrers and the referral history,
     * optionally narrowed by the referrer's and/or the referred user's name
     * or email.
     */
    public function index(Request $request): Response
    {
        $request->validate([
            'referrer' => ['nullable', 'string', 'max:255'],
            'referred' => ['nullable', 'string', 'max:255'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $referrer = $request->string('referrer')
            ->trim()
            ->toString();
        $referred = $request->string('referred')
            ->trim()
            ->toString();
        $perPage = $request->integer('per_page', 20);

        $referrals = $this->service
            ->recent($referrer, $referred, $perPage);

        return Inertia::render('admin/referrals', [
            'filters' => [
                'referrer' => $referrer,
                'referred' => $referred,
                'perPage' => $perPage,
            ],
            'summary' => Referral::summary(),
            'leaderboard' => $this->service
                ->leaderboard()
                ->map(fn (User $user) => [
                    'userId' => $user->id,
                    'name' => $user->name,
                    'avatar' => $user->avatar,
                    'referralsCount' => $user->referrals_made_count,
                ]),
            'referrals' => $referrals
                ->getCollection()
                ->map(fn (Referral $referral) => [
                    'id' => $referral->id,
                    'referrerName' => $referral->referrer?->name,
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

    /**
     * Credit a user to a referrer by hand, for someone who signed up without
     * using a referral link. Tree has no admin users page, so both are
     * picked by email here. Same rules as Referral::record(): no
     * self-referral, and a user can only ever be referred once. The
     * referrer gets the same email as a signup through their link.
     */
    public function attach(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'userEmail' => ['required', 'email', 'exists:users,email'],
            'referrerEmail' => ['required', 'email', 'exists:users,email'],
        ], [
            'userEmail.exists' => 'No user has that email.',
            'referrerEmail.exists' => 'No user has that email.',
        ]);

        $user = User::query()
            ->where('email', $data['userEmail'])
            ->firstOrFail();
        $referrer = User::query()
            ->where('email', $data['referrerEmail'])
            ->firstOrFail();

        if ($referrer->is($user)) {
            throw ValidationException::withMessages([
                'referrerEmail' => 'A user can\'t refer themselves.',
            ]);
        }

        if ($user
            ->referral()
            ->exists()) {
            throw ValidationException::withMessages([
                'userEmail' => "{$user->name} is already credited to a referrer.",
            ]);
        }

        $referral = Referral::query()
            ->create([
                'referrer_id' => $referrer->id,
                'referred_id' => $user->id,
            ]);

        ReferralAttachedEvent::dispatch($referral);

        Inertia::flash('toast', ['type' => 'success', 'message' => "{$user->name} credited to {$referrer->name}."]);

        return to_route('admin.referrals.index');
    }
}
