<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Tells a referrer that someone joined through their referral link (or was
 * credited to them by an admin). Tree has no in-app or push notifications,
 * so it's an email.
 */
class ReferralSignupNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(protected User $newUser) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Your referral just joined Black Tree!')
            ->greeting('Hello '.$notifiable->name.',')
            ->line("🎉 {$this->newUser->name} just joined Black Tree using your referral link!")
            ->action('View your referrals', route('referrals.edit'));
    }
}
