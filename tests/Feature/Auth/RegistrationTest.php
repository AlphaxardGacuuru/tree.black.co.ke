<?php

namespace Tests\Feature\Auth;

use App\Models\Invitation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Fortify\Features;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->skipUnlessFortifyHas(Features::registration());
    }

    public function test_registration_screen_can_be_rendered()
    {
        $response = $this->get(route('register'));

        $response->assertOk();
    }

    public function test_new_users_can_register()
    {
        $response = $this->post(route('register.store'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'terms' => '1',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false))
            ->assertInertiaFlash('toast.type', 'success')
            ->assertInertiaFlash('toast.message', 'Registration successful!');

        $this->assertNotNull(User::query()
            ->where('email', 'test@example.com')
            ->value('terms_accepted_at'));
    }

    public function test_registration_requires_accepting_the_terms(): void
    {
        $this->post(route('register.store'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])
            ->assertSessionHasErrors([
                'terms' => 'Please accept the Terms of Service and Privacy Policy to continue.',
            ]);

        $this->assertGuest();
        $this->assertDatabaseMissing('users', ['email' => 'test@example.com']);
    }

    public function test_invited_relatives_can_register_after_accepting_the_terms(): void
    {
        $inviter = User::factory()
            ->create(['gender' => 'female']);

        $invitation = Invitation::query()
            ->create([
                'token' => Invitation::generateToken(),
                'inviter_id' => $inviter->id,
                'relationship_type' => 'brother',
                'expires_at' => now()->addDays(7),
            ]);

        $this->get(route('family-join.redeem', ['token' => $invitation->token]))
            ->assertRedirect(route('register'));

        $this->get(route('register'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('auth/register')
                ->where('familyJoin.inviter_name', $inviter->name));

        $this->post(route('register.store'), [
            'name' => 'Invited Brother',
            'email' => 'brother@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])
            ->assertSessionHasErrors('terms');

        $this->post(route('register.store'), [
            'name' => 'Invited Brother',
            'email' => 'brother@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'terms' => '1',
        ])
            ->assertRedirect(route('dashboard', absolute: false));

        $brother = User::query()
            ->where('email', 'brother@example.com')
            ->firstOrFail();

        $this->assertNotNull($brother->terms_accepted_at);
        $this->assertDatabaseHas('family_relationships', [
            'user_id' => $inviter->id,
            'related_user_id' => $brother->id,
            'relationship_type' => 'brother',
        ]);
        $this->assertNotNull($invitation->refresh()->used_at);
    }

    public function test_the_terms_and_privacy_pages_are_public(): void
    {
        $this->get(route('terms'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('terms'));

        $this->get(route('privacy'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('privacy'));
    }
}
