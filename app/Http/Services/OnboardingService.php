<?php

namespace App\Http\Services;

use App\Models\User;

class OnboardingService extends Service
{
    /**
     * Only ever called from the browser's real `appinstalled` event or an
     * "accepted" install-prompt outcome, so a set pwa_installed_at genuinely
     * means the app was installed. The first install is kept, so a repeated
     * call changes nothing.
     */
    public function recordPwaInstalled(User $user): User
    {
        if ($user->pwa_installed_at === null) {
            $user
                ->forceFill(['pwa_installed_at' => now()])
                ->save();
        }

        return $user;
    }
}
