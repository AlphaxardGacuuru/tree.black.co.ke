<?php

namespace App\Notifications\Messages;

use NotificationChannels\WebPush\WebPushMessage as BaseWebPushMessage;

/**
 * The web push message every notification should send (via WebPushChannel),
 * so pushes share the same defaults.
 */
class WebPushMessage extends BaseWebPushMessage
{
    /**
     * Pushes go out as high urgency unless a notification says otherwise,
     * so an idle phone shows them straight away instead of holding them
     * until it next wakes up.
     *
     * @return array<string, mixed>
     */
    public function getOptions(): array
    {
        return [
            'urgency' => 'high',
            ...parent::getOptions(),
        ];
    }
}
