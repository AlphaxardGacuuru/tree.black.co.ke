<?php

namespace App\Events;

use App\Models\Referral;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

/**
 * A user was credited to a referrer: they signed up through a referral link
 * (see Referral::record) or an admin credited them by hand (see
 * AdminReferralController::attach).
 */
class ReferralAttachedEvent
{
    use Dispatchable, SerializesModels;

    public function __construct(public Referral $referral) {}
}
