<?php

namespace App\Listeners;

use App\Models\User;
use App\Models\UserLogin;
use Illuminate\Auth\Events\Login;
use Illuminate\Support\Str;

/**
 * Every way in (Google, the password form, its two-factor step and
 * registering) ends in Auth::login(), which fires Login, so they're all
 * recorded here.
 */
class UserLoggedInListener
{
    /**
     * The routes that sign a user in, and how. Login also fires when a
     * remember cookie restores an expired session, which isn't a sign-in,
     * so logins from any other route are left out.
     */
    private const METHODS = [
        'login.google.callback' => UserLogin::METHOD_GOOGLE,
        'login.store' => UserLogin::METHOD_PASSWORD,
        'two-factor.login.store' => UserLogin::METHOD_PASSWORD,
        'register.store' => UserLogin::METHOD_PASSWORD,
    ];

    public function __construct()
    {
        //
    }

    public function handle(Login $event): void
    {
        if (! $event->user instanceof User) {
            return;
        }

        $method = self::METHODS[request()->route()?->getName()] ?? null;

        if ($method) {
            $this->recordLogin($event->user, $method);
        }

        $event->user->markActive();
    }

    private function recordLogin(User $user, string $method): void
    {
        $request = request();

        $user->logins()
            ->create([
                'method' => $method,
                'ip_address' => $request->ip(),
                'user_agent' => Str::limit((string) $request->userAgent(), 1000, ''),
            ]);
    }
}
