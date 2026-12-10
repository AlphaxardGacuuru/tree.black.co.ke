<?php

namespace Tests\Feature\Admin;

use App\Models\Referral;
use App\Models\User;
use App\Notifications\ReferralSignupNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminReferralTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()
            ->create(['email' => config('admin.email')]);
    }

    public function test_everyone_else_is_refused(): void
    {
        $this->get(route('admin.referrals.index'))
            ->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create())
            ->get(route('admin.referrals.index'))
            ->assertForbidden();

        $this->actingAs(User::factory()->create())
            ->post(route('admin.referrals.attach'))
            ->assertForbidden();
    }

    public function test_admins_see_totals_the_leaderboard_and_filtered_history(): void
    {
        $admin = $this->admin();
        $amina = User::factory()
            ->create(['name' => 'Amina']);
        $baraka = User::factory()
            ->create(['name' => 'Baraka']);
        Referral::record($amina->id, User::factory()->create(['name' => 'Chebet']));
        Referral::record($amina->id, User::factory()->create(['name' => 'Daudi']));
        Referral::record($baraka->id, User::factory()->create(['name' => 'Esther']));

        $this->actingAs($admin)
            ->get(route('admin.referrals.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/referrals')
                ->where('summary.totalReferrals', 3)
                ->where('summary.totalReferrers', 2)
                ->where('leaderboard.0.name', 'Amina')
                ->where('leaderboard.0.referralsCount', 2)
                ->has('referrals', 3));

        $this->actingAs($admin)
            ->get(route('admin.referrals.index', ['referrer' => 'Baraka']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('referrals', 1)
                ->where('referrals.0.referredName', 'Esther')
                ->where('filters.referrer', 'Baraka'));
    }

    public function test_admins_can_credit_a_user_to_a_referrer_once(): void
    {
        Notification::fake();
        $admin = $this->admin();
        $referrer = User::factory()
            ->create(['email' => 'referrer@example.com']);
        $user = User::factory()
            ->create(['email' => 'user@example.com']);

        $this->actingAs($admin)
            ->post(route('admin.referrals.attach'), [
                'userEmail' => 'user@example.com',
                'referrerEmail' => 'referrer@example.com',
            ])
            ->assertRedirect(route('admin.referrals.index'))
            ->assertInertiaFlash('toast.type', 'success');

        $this->assertSame($referrer->id, $user->referral()->sole()->referrer_id);
        Notification::assertSentTo($referrer, ReferralSignupNotification::class);

        $this->actingAs($admin)
            ->post(route('admin.referrals.attach'), [
                'userEmail' => 'user@example.com',
                'referrerEmail' => $admin->email,
            ])
            ->assertSessionHasErrors('userEmail');

        $this->actingAs($admin)
            ->post(route('admin.referrals.attach'), [
                'userEmail' => 'referrer@example.com',
                'referrerEmail' => 'referrer@example.com',
            ])
            ->assertSessionHasErrors('referrerEmail');

        $this->actingAs($admin)
            ->post(route('admin.referrals.attach'), [
                'userEmail' => 'nobody@example.com',
                'referrerEmail' => 'referrer@example.com',
            ])
            ->assertSessionHasErrors('userEmail');

        $this->assertSame(1, Referral::query()->count());
    }
}
