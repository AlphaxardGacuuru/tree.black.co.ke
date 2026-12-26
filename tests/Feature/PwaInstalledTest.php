<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PwaInstalledTest extends TestCase
{
    use RefreshDatabase;

    public function test_recording_an_install_sets_the_timestamp(): void
    {
        $this->freezeSecond();
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/onboarding/pwa-installed')
            ->assertOk()
            ->assertJson(['pwaInstalledAt' => now()->toIso8601String()]);

        $this->assertTrue($user
            ->fresh()
            ->pwa_installed_at
            ->equalTo(now()));
    }

    public function test_recording_an_install_again_keeps_the_first_install(): void
    {
        $installedAt = now()
            ->subWeek()
            ->startOfSecond();
        $user = User::factory()->create();
        $user
            ->forceFill(['pwa_installed_at' => $installedAt])
            ->save();

        $this->actingAs($user)
            ->postJson('/api/onboarding/pwa-installed')
            ->assertOk()
            ->assertJson(['pwaInstalledAt' => $installedAt->toIso8601String()]);

        $this->assertTrue($user
            ->fresh()
            ->pwa_installed_at
            ->equalTo($installedAt));
    }

    public function test_guests_cannot_record_an_install(): void
    {
        $this->postJson('/api/onboarding/pwa-installed')
            ->assertUnauthorized();
    }
}
