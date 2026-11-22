<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use App\Models\UserLogin;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;
use Mockery;
use Tests\TestCase;

class AdminUserLoginTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()
            ->create(['email' => config('admin.email')]);
    }

    public function test_a_google_login_is_recorded(): void
    {
        $user = User::factory()
            ->create(['email' => 'google-user@example.com']);

        $googleUser = Mockery::mock(SocialiteUser::class);
        $googleUser->shouldReceive('getId')->andReturn('google-user-123');
        $googleUser->shouldReceive('getEmail')->andReturn('google-user@example.com');
        $googleUser->shouldReceive('getName')->andReturn($user->name);
        $googleUser->shouldReceive('getAvatar')->andReturn(null);

        $provider = Mockery::mock();
        $provider->shouldReceive('user')->andReturn($googleUser);

        Socialite::shouldReceive('driver')
            ->with('google')
            ->andReturn($provider);

        $this->withHeader('User-Agent', 'Mozilla/5.0 (Linux; Android 14) Chrome/130.0')
            ->get(route('login.google.callback'))
            ->assertRedirect();

        $login = UserLogin::query()
            ->sole();

        $this->assertSame($user->id, $login->user_id);
        $this->assertSame(UserLogin::METHOD_GOOGLE, $login->method);
        $this->assertSame('127.0.0.1', $login->ip_address);
        $this->assertSame('Mozilla/5.0 (Linux; Android 14) Chrome/130.0', $login->user_agent);
        $this->assertNotNull($user->fresh()->last_active_at);
    }

    public function test_a_password_login_is_recorded(): void
    {
        $user = User::factory()
            ->create();

        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
        ])
            ->assertRedirect();

        $this->assertDatabaseHas('user_logins', [
            'user_id' => $user->id,
            'method' => UserLogin::METHOD_PASSWORD,
        ]);
    }

    public function test_requests_mark_the_user_active_at_most_every_few_minutes(): void
    {
        $this->freezeSecond();

        $user = User::factory()
            ->create();

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk();

        $this->assertTrue($user->fresh()->last_active_at->eq(now()));

        $this->travel(User::ACTIVITY_INTERVAL_MINUTES - 1)->minutes();

        $this->actingAs($user->fresh())
            ->get(route('dashboard'))
            ->assertOk();

        $this->assertTrue($user->fresh()->last_active_at->eq(now()->subMinutes(User::ACTIVITY_INTERVAL_MINUTES - 1)));

        $this->travel(2)->minutes();

        $this->actingAs($user->fresh())
            ->get(route('dashboard'))
            ->assertOk();

        $this->assertTrue($user->fresh()->last_active_at->eq(now()));
    }

    public function test_active_users_are_counted_by_their_last_activity(): void
    {
        User::factory()
            ->create(['last_active_at' => now()->subHours(2)]);
        User::factory()
            ->create(['last_active_at' => now()->subDays(3)]);
        User::factory()
            ->create(['last_active_at' => now()->subDays(20)]);
        User::factory()
            ->create(['last_active_at' => now()->subDays(60)]);

        $this->assertSame(['day' => 1, 'week' => 2, 'month' => 3], User::activeCounts());
    }

    public function test_admins_can_list_and_search_logins(): void
    {
        $jane = User::factory()
            ->create(['name' => 'Jane Wanjiru']);
        $tom = User::factory()
            ->create(['name' => 'Tom Otieno']);

        UserLogin::factory()
            ->for($jane)
            ->create(['created_at' => now()->subDay()]);
        UserLogin::factory()
            ->for($tom)
            ->create();

        $admin = $this->admin();

        $this->actingAs($admin)
            ->get(route('admin.logins.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/logins')
                ->has('logins', 2)
                ->where('logins.0.user.name', 'Tom Otieno')
                ->where('meta.total', 2)
                ->has('meta.daily', 30)
                ->where('meta.daily.29', ['date' => now()->toDateString(), 'logins' => 1, 'users' => 1])
                ->where('auth.can_view_user_logins', true));

        $this->actingAs($admin)
            ->get(route('admin.logins.index', ['search' => 'jane']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('logins', 1)
                ->where('logins.0.user.name', 'Jane Wanjiru')
                ->where('filters.search', 'jane'));
    }

    public function test_only_admins_can_see_logins(): void
    {
        $user = User::factory()
            ->create();

        $this->actingAs($user)
            ->get(route('admin.logins.index'))
            ->assertForbidden();

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.can_view_user_logins', false));
    }

    public function test_old_logins_are_pruned(): void
    {
        $old = UserLogin::factory()
            ->create(['created_at' => now()->subDays(UserLogin::RETENTION_DAYS + 1)]);
        $recent = UserLogin::factory()
            ->create();

        $this->artisan('model:prune', ['--model' => [UserLogin::class]])
            ->assertSuccessful();

        $this->assertModelMissing($old);
        $this->assertModelExists($recent);
    }
}
