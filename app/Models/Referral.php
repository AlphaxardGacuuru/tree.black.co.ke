<?php

namespace App\Models;

use App\Events\ReferralAttachedEvent;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class Referral extends Model
{
    use HasUuids;

    /**
     * Where a "?ref=<userId>" code waits in the session until the visitor
     * signs up (see CaptureReferralCode).
     */
    public const SESSION_KEY = 'referral_ref';

    protected $fillable = [
        'referrer_id',
        'referred_id',
    ];

    public function referrer(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function referred(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Credit $referrerId with referring $referred, unless it's missing,
     * self-referral, the referrer doesn't exist, or $referred is already
     * credited to someone (each user can only ever be referred once). The
     * referrer is told through ReferralAttachedEvent.
     */
    public static function record(?string $referrerId, User $referred): ?self
    {
        if (! Str::isUuid($referrerId) || $referrerId === $referred->id) {
            return null;
        }

        if (! User::query()
            ->whereKey($referrerId)
            ->exists()) {
            return null;
        }

        $referral = static::query()
            ->firstOrCreate(
                ['referred_id' => $referred->id],
                ['referrer_id' => $referrerId]
            );

        if ($referral->wasRecentlyCreated) {
            ReferralAttachedEvent::dispatch($referral);
        }

        return $referral;
    }

    /**
     * Headline referral numbers for the admin referrals page.
     *
     * @return array{totalReferrals: int, totalReferrers: int}
     */
    public static function summary(): array
    {
        return [
            'totalReferrals' => static::query()->count(),
            'totalReferrers' => static::query()
                ->distinct()
                ->count('referrer_id'),
        ];
    }
}
