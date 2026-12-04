<?php

namespace App\Providers;



use Illuminate\Support\ServiceProvider;
use Illuminate\Auth\Notifications\ResetPassword;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        ResetPassword::createUrlUsing(function ($user, string $token) {

            $frontendUrl = config(
                'services.frontend_url',
                'http://localhost:5173'
            );

            return rtrim($frontendUrl, '/') . '/reset-password?' .
                http_build_query([
                    'token' => $token,
                    'email' => $user->getEmailForPasswordReset(),
                ]);
        });
    }
}
