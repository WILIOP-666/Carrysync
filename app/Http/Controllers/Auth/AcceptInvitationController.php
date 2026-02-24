<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;

class AcceptInvitationController extends Controller
{
    /**
     * Show the acceptance form.
     */
    public function show(Request $request, User $user)
    {
        // 1. Check Signature Validity
        if (! $request->hasValidSignature()) {
            // Check if user is already active (maybe they clicked a link but already registered?)
            if ($user->status === 'Active') {
                return redirect()->route('login')->with('status', 'Account already active. Please login.');
            }
            
            return Inertia::render('auth/invitation-expired');
        }

        // 2. Check User Status (Double check)
        // If user is already active, don't let them reset password via this link
        if ($user->status === 'Active') {
             return redirect()->route('login')->with('status', 'Account already active. Please login.');
        }

        if ($user->status === 'Expired') {
            return Inertia::render('auth/invitation-expired');
        }

        // 3. Render View
        return Inertia::render('auth/accept-invitation', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'avatar' => $user->avatar,
            ],
            'queryParams' => $request->query(),
        ]);
    }

    /**
     * Handle the password setup.
     */
    public function store(Request $request, User $user)
    {
        // 1. Check Signature again for extra security (optional but recommended)
         if (! $request->hasValidSignature()) {
            return Inertia::render('auth/invitation-expired');
        }

        if ($user->status === 'Expired') {
            return Inertia::render('auth/invitation-expired');
        }

        // 2. Validate
        $request->validate([
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        // 3. Update User
        $user->forceFill([
            'password' => Hash::make($request->password),
            'status' => 'Active',
            'email_verified_at' => now(),
        ])->save();

        // 3a. Send Success Email
        try {
            \Illuminate\Support\Facades\Mail::to($user->email)->send(new \App\Mail\UserRegistered($user));
        } catch (\Exception $e) {
            // Log error but continue flow (so user can still login)
            \Illuminate\Support\Facades\Log::error('Failed to send registration success email: ' . $e->getMessage());
        }

        // 4. Login User (Auto login)
        Auth::login($user);

        // 5. Render Success View (User is logged in)
        return Inertia::render('auth/invitation-success');
    }
}
