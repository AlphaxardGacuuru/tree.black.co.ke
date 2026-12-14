<?php

use App\Http\Controllers\Admin\AdminReferralController;
use App\Http\Controllers\Admin\AdminUserLoginController;
use App\Http\Controllers\Auth\SocialiteController;
use App\Http\Controllers\FamilyRelationshipController;
use App\Http\Controllers\InvitationRedeemController;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

Route::inertia('terms', 'terms')
    ->name('terms');
Route::inertia('privacy', 'privacy')
    ->name('privacy');

Route::middleware('guest')->group(function () {
    Route::get('login/google/redirect', [SocialiteController::class, 'redirect'])
        ->name('login.google.redirect');
    Route::get('login/google/callback', [SocialiteController::class, 'callback'])
        ->name('login.google.callback');

    Route::get('family-join/{token}', InvitationRedeemController::class)
        ->name('family-join.redeem');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    Route::resources([
        'family-relationships' => FamilyRelationshipController::class,
    ]);

    Route::post('family-relationships/share-link', [FamilyRelationshipController::class, 'shareLink'])
        ->name('family-relationships.share-link');
});

Route::middleware(['auth', 'verified', 'can:viewUserLogins'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('logins', [AdminUserLoginController::class, 'index'])
            ->name('logins.index');
    });

Route::middleware(['auth', 'verified', 'can:viewReferrals'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('referrals', [AdminReferralController::class, 'index'])
            ->name('referrals.index');
        Route::post('referrals', [AdminReferralController::class, 'attach'])
            ->name('referrals.attach');
    });

require __DIR__.'/settings.php';
