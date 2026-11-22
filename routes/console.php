<?php

use App\Models\UserLogin;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Sign-in records older than UserLogin::RETENTION_DAYS.
Schedule::command('model:prune', ['--model' => [UserLogin::class]])
    ->daily();
