<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\SocialAccount;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;
use Illuminate\Support\Str;

class MicrosoftAuthController extends Controller
{
    /**
     * Redirect the user to the Microsoft authentication page.
     */
    public function redirect()
    {
        return Socialite::driver('azure')
            ->scopes([
                'openid', 'profile', 'email', 'offline_access',
                'Calendars.ReadWrite', 'Mail.ReadWrite', 'Files.ReadWrite.All'
            ])
            ->redirect();
    }

    /**
     * Obtain the user information from Microsoft.
     */
    public function callback()
    {
        try {
            $microsoftUser = Socialite::driver('azure')->user();
        } catch (\Exception $e) {
            \Log::error('Microsoft Auth Error: ' . $e->getMessage(), [
                'exception' => $e,
                'request' => request()->all()
            ]);
            return redirect()->route('login')->with('error', 'Authentication failed: ' . $e->getMessage());
        }

        $socialAccount = SocialAccount::where('provider', 'azure')
            ->where('provider_user_id', $microsoftUser->getId())
            ->first();

        if ($socialAccount) {
            $user = $socialAccount->user;
        } else {
            // If user is already logged in, use the current user
            if (Auth::check()) {
                $user = Auth::user();
            } else {
                // Check if user already exists by email
                $user = User::where('email', $microsoftUser->getEmail())->first();

                if (!$user) {
                    $user = User::create([
                        'name' => $microsoftUser->getName(),
                        'email' => $microsoftUser->getEmail(),
                        'password' => bcrypt(Str::random(24)),
                        'status' => 'Active',
                        'role_id' => 6, // Default to Staff
                    ]);
                }
            }

            $socialAccount = new SocialAccount([
                'provider' => 'azure',
                'provider_user_id' => $microsoftUser->getId(),
            ]);
        }

        $isNewUser = !$socialAccount->exists;

        // Update tokens in case they changed
        $socialAccount->fill([
            'user_id' => $user->id,
            'access_token' => $microsoftUser->token ?? 'dummy-token',
            'refresh_token' => $microsoftUser->refreshToken,
            'token_expires_at' => property_exists($microsoftUser, 'expiresIn') && $microsoftUser->expiresIn 
                ? now()->addSeconds($microsoftUser->expiresIn) 
                : null,
        ])->save();

        Auth::login($user);

        $message = $isNewUser 
            ? "Welcome! Your account has been created and linked via Microsoft." 
            : "Welcome back, " . $user->name . "!";

        return redirect()->intended('/dashboard')->with('success', $message);
    }
}
