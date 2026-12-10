<?php

namespace App\Http\Middleware;

use App\Models\Referral;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * A shared link ("?ref=<userId>") can land on any page and the visitor might
 * browse a bit before signing up, so the code is kept in the session until
 * registration or a first Google sign-in uses it. The session survives the
 * Google round trip, so no cookie is needed for that.
 */
class CaptureReferralCode
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->filled('ref') && ! $request->user()) {
            $request
                ->session()
                ->put(Referral::SESSION_KEY, $request->string('ref')->limit(255, '')->toString());
        }

        return $next($request);
    }
}
