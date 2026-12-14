<?php

namespace Tests\Feature;

use App\Models\Referral;
use App\Models\User;
use App\Notifications\ReferralSignupNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;
use Mockery;
use Tests\TestCase;

class ReferralTest extends TestCase
{
    use RefreshDatabase;

    private function register(string $email = 'new@example.com'): void
    {
        $this->post(route('register.store'), [
            'name' => 'New User',
            'email' => $email,
            'password' => 'password',
            'password_confirmation' => 'password',
            'terms' => '1',
        ])
            ->assertRedirect();
    }

    private function fakeGoogleUser(string $email): void
    {
        $googleUser = Mockery::mock(SocialiteUser::class);
        $googleUser->shouldReceive('getId')->andReturn('google-'.$email);
        $googleUser->shouldReceive('getEmail')->andReturn($email);
        $googleUser->shouldReceive('getName')->andReturn('Google User');
        $googleUser->shouldReceive('getAvatar')->andReturn(null);

        $provider = Mockery::mock();
        $provider->shouldReceive('user')->andReturn($googleUser);

        Socialite::shouldReceive('driver')
            ->with('google')
            ->andReturn($provider);
    }

    public function test_registering_after_opening_a_referral_link_credits_and_emails_the_referrer(): void
    {
        Notification::fake();
        $referrer = User::factory()
            ->create();

        $this->get(route('register', ['ref' => $referrer->id]))
            ->assertOk();
        $this->register();

        $referred = User::query()
            ->where('email', 'new@example.com')
            ->sole();
        $this->assertSame($referrer->id, $referred->referral->referrer_id);
        Notification::assertSentTo($referrer, ReferralSignupNotification::class);
    }

    public function test_the_code_survives_browsing_other_pages_first(): void
    {
        $referrer = User::factory()
            ->create();

        $this->get('/?ref='.$referrer->id);
        $this->get(route('login'));
        $this->register();

        $this->assertSame(1, $referrer->referralsMade()->count());
    }

    public function test_an_unknown_or_malformed_referral_code_is_ignored(): void
    {
        $this->get(route('register', ['ref' => 'not-a-uuid']));
        $this->register('one@example.com');

        $this->post(route('logout'));
        $this->get(route('register', ['ref' => '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d']));
        $this->register('two@example.com');

        $this->assertSame(0, Referral::query()->count());
    }

    public function test_a_user_cannot_refer_themselves_or_be_credited_twice(): void
    {
        $user = User::factory()
            ->create();
        $first = User::factory()
            ->create();
        $second = User::factory()
            ->create();

        $this->assertNull(Referral::record($user->id, $user));

        Referral::record($first->id, $user);
        Referral::record($second->id, $user);

        $this->assertSame($first->id, $user->referral()->sole()->referrer_id);
    }

    public function test_signing_up_with_google_through_a_referral_link_credits_the_referrer(): void
    {
        Notification::fake();
        $referrer = User::factory()
            ->create();
        $this->fakeGoogleUser('google-new@example.com');

        $this->get('/?ref='.$referrer->id);
        $this->get(route('login.google.callback'))
            ->assertRedirect();

        $this->assertSame(1, $referrer->referralsMade()->count());
        Notification::assertSentTo($referrer, ReferralSignupNotification::class);
    }

    public function test_an_existing_user_signing_in_with_google_is_not_credited(): void
    {
        $referrer = User::factory()
            ->create();
        User::factory()
            ->create(['email' => 'old@example.com']);
        $this->fakeGoogleUser('old@example.com');

        $this->get('/?ref='.$referrer->id);
        $this->get(route('login.google.callback'));

        $this->assertSame(0, Referral::query()->count());
    }

    public function test_users_see_their_link_and_their_own_referrals(): void
    {
        $user = User::factory()
            ->create();
        $friend = User::factory()
            ->create(['name' => 'Wanjiru']);
        Referral::record($user->id, $friend);
        Referral::record(User::factory()->create()->id, User::factory()->create());

        $this->actingAs($user)
            ->get(route('referrals.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('settings/referrals')
                ->where('referralLink', route('register', ['ref' => $user->id]))
                ->has('referrals', 1)
                ->where('referrals.0.referredName', 'Wanjiru')
                ->where('meta.total', 1));
    }
}
