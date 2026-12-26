<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PushSubscriptionTest extends TestCase
{
    use RefreshDatabase;

    private const ENDPOINT = 'https://fcm.googleapis.com/fcm/send/abc';

    public function test_a_user_can_save_their_push_subscription(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/push-subscriptions', [
                'endpoint' => self::ENDPOINT,
                'keys' => ['p256dh' => 'key', 'auth' => 'token'],
            ])
            ->assertOk();

        $this->assertDatabaseHas('push_subscriptions', [
            'subscribable_type' => User::class,
            'subscribable_id' => $user->id,
            'endpoint' => self::ENDPOINT,
            'public_key' => 'key',
            'auth_token' => 'token',
        ]);
    }

    public function test_saving_the_same_endpoint_again_moves_it_to_the_new_user(): void
    {
        $previous = User::factory()->create();
        $previous->updatePushSubscription(self::ENDPOINT, 'old-key', 'old-token');
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/push-subscriptions', [
                'endpoint' => self::ENDPOINT,
                'keys' => ['p256dh' => 'key', 'auth' => 'token'],
            ])
            ->assertOk();

        $this->assertDatabaseCount('push_subscriptions', 1);
        $this->assertSame(1, $user
            ->pushSubscriptions()
            ->count());
        $this->assertSame(0, $previous
            ->pushSubscriptions()
            ->count());
    }

    public function test_saving_a_subscription_requires_its_keys(): void
    {
        $this->actingAs(User::factory()->create())
            ->postJson('/api/push-subscriptions', ['endpoint' => self::ENDPOINT])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['keys.p256dh', 'keys.auth']);
    }

    public function test_a_user_can_delete_their_push_subscription(): void
    {
        $user = User::factory()->create();
        $user->updatePushSubscription(self::ENDPOINT, 'key', 'token');

        $this->actingAs($user)
            ->deleteJson('/api/push-subscriptions', ['endpoint' => self::ENDPOINT])
            ->assertOk();

        $this->assertDatabaseMissing('push_subscriptions', ['endpoint' => self::ENDPOINT]);
    }

    public function test_a_user_cannot_delete_someone_elses_push_subscription(): void
    {
        $owner = User::factory()->create();
        $owner->updatePushSubscription(self::ENDPOINT, 'key', 'token');

        $this->actingAs(User::factory()->create())
            ->deleteJson('/api/push-subscriptions', ['endpoint' => self::ENDPOINT])
            ->assertOk();

        $this->assertDatabaseHas('push_subscriptions', ['endpoint' => self::ENDPOINT]);
    }

    public function test_guests_cannot_save_or_delete_subscriptions(): void
    {
        $this->postJson('/api/push-subscriptions', [
            'endpoint' => self::ENDPOINT,
            'keys' => ['p256dh' => 'key', 'auth' => 'token'],
        ])
            ->assertUnauthorized();

        $this->deleteJson('/api/push-subscriptions', ['endpoint' => self::ENDPOINT])
            ->assertUnauthorized();
    }

    public function test_the_notifications_settings_page_shares_the_subscription_count(): void
    {
        $user = User::factory()->create();
        $user->updatePushSubscription(self::ENDPOINT, 'key', 'token');

        $this->actingAs($user)
            ->get(route('notifications.edit'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('settings/notifications')
                ->where('auth.user.push_subscriptions_count', 1),
            );
    }
}
