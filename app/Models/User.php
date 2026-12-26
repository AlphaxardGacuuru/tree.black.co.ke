<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Str;
use Laravel\Fortify\TwoFactorAuthenticatable;
use NotificationChannels\WebPush\HasPushSubscriptions;

#[Fillable(['name', 'email', 'password', 'gender', 'google_id', 'avatar', 'email_verified_at', 'terms_accepted_at'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasPushSubscriptions, HasUuids, Notifiable, TwoFactorAuthenticatable;

    /**
     * The largest profile picture a user can upload, in kilobytes.
     */
    public const MAX_AVATAR_KB = 5120;

    /**
     * Where uploaded profile pictures live on the public disk.
     */
    public const AVATAR_UPLOAD_DIRECTORY = 'avatars/uploads';

    /**
     * How long last_active_at may lag behind, so an active user only costs
     * one write every few minutes (see TrackUserActivity).
     */
    public const ACTIVITY_INTERVAL_MINUTES = 5;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'last_active_at' => 'datetime',
            'terms_accepted_at' => 'datetime',
            'pwa_installed_at' => 'datetime',
        ];
    }

    /**
     * Serve an uploaded picture's public disk path as a URL. Google (and
     * seeded) pictures are already full URLs, and no picture stays null so
     * the frontend falls back to the user's initials.
     */
    protected function avatar(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value): ?string => match (true) {
                blank($value) => null,
                Str::startsWith($value, ['http://', 'https://', '/']) => $value,
                default => '/storage/'.$value,
            },
        );
    }

    /**
     * Whether the user picked their own profile picture, which Google
     * sign-in then leaves alone.
     */
    public function hasUploadedAvatar(): bool
    {
        return Str::of((string) $this->getRawOriginal('avatar'))
            ->startsWith(static::AVATAR_UPLOAD_DIRECTORY.'/');
    }

    /**
     * Other users this user referred, who signed up via their referral link.
     */
    public function referralsMade(): HasMany
    {
        return $this->hasMany(Referral::class, 'referrer_id');
    }

    /**
     * Who referred this user, if anyone (a user can only be referred once).
     */
    public function referral(): HasOne
    {
        return $this->hasOne(Referral::class, 'referred_id');
    }

    public function logins(): HasMany
    {
        return $this->hasMany(UserLogin::class);
    }

    /**
     * Users whose name or email contains $term, grouped so it can be
     * combined with other conditions.
     */
    public function scopeSearch(Builder $query, string $term): Builder
    {
        return $query->where(fn (Builder $query) => $query
            ->where('name', 'like', "%{$term}%")
            ->orWhere('email', 'like', "%{$term}%"));
    }

    /**
     * Note that the user is using the app, at most once every
     * ACTIVITY_INTERVAL_MINUTES. Leaves updated_at alone, since nothing
     * about the account itself changed.
     */
    public function markActive(): void
    {
        if ($this->last_active_at?->gt(now()->subMinutes(self::ACTIVITY_INTERVAL_MINUTES))) {
            return;
        }

        static::withoutTimestamps(fn () => $this
            ->forceFill(['last_active_at' => now()])
            ->saveQuietly());
    }

    /**
     * Users who used the app in the last day, week and month. Tree has no
     * seeded accounts to leave out, so every user counts.
     *
     * @return array{day: int, week: int, month: int}
     */
    public static function activeCounts(): array
    {
        $counts = static::query()
            ->toBase()
            ->selectRaw('SUM(CASE WHEN last_active_at >= ? THEN 1 ELSE 0 END) as day', [now()->subDay()])
            ->selectRaw('SUM(CASE WHEN last_active_at >= ? THEN 1 ELSE 0 END) as week', [now()->subWeek()])
            ->selectRaw('SUM(CASE WHEN last_active_at >= ? THEN 1 ELSE 0 END) as month', [now()->subMonth()])
            ->first();

        return [
            'day' => (int) $counts->day,
            'week' => (int) $counts->week,
            'month' => (int) $counts->month,
        ];
    }

    /**
     * The admin pages are open to the configured admin email only (see
     * config/admin.php).
     */
    public function isAdmin(): bool
    {
        return $this->email === config('admin.email');
    }
}
