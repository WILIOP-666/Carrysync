<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Models\SocialAccount;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Socialite\Facades\Socialite;
use Mockery;

uses(RefreshDatabase::class);

test('microsoft redirect works', function () {
    $response = $this->get(route('auth.microsoft.redirect'));

    $response->assertStatus(302);
    $this->assertStringContainsString('login.microsoftonline.com', $response->getTargetUrl());
});

test('microsoft callback can register a new user', function () {
    $abstractUser = (object) [
        'token' => 'fake-token',
        'refreshToken' => 'fake-refresh',
        'expiresIn' => 3600,
    ];
    $abstractUser->getId = fn() => 'ms-123';
    $abstractUser->getEmail = fn() => 'newuser@example.com';
    $abstractUser->getName = fn() => 'New MS User';
    
    // Convert to mock to support the method calls if necessary, but Socialite provider expects an object usually.
    // However, let's use a mock for getId/getEmail/getName to be safe.
    $mockUser = Mockery::mock('Laravel\Socialite\Two\User');
    $mockUser->shouldReceive('getId')->andReturn('ms-123');
    $mockUser->shouldReceive('getEmail')->andReturn('newuser@example.com');
    $mockUser->shouldReceive('getName')->andReturn('New MS User');
    $mockUser->token = 'fake-token';
    $mockUser->refreshToken = 'fake-refresh';
    $mockUser->expiresIn = 3600;

    Socialite::shouldReceive('driver')->with('azure')->andReturn(Mockery::mock('Laravel\Socialite\Contracts\Provider', [
        'user' => $mockUser
    ]));

    $response = $this->get(route('auth.microsoft.callback'));

    $this->assertDatabaseHas('users', [
        'email' => 'newuser@example.com',
        'name' => 'New MS User'
    ]);

    $this->assertDatabaseHas('social_accounts', [
        'provider' => 'azure',
        'provider_user_id' => 'ms-123'
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect('/dashboard');
    $response->assertSessionHas('success', 'Welcome! Your account has been created and linked via Microsoft.');
});

test('microsoft callback can login an existing user', function () {
    $user = User::factory()->create([
        'email' => 'existing@example.com', 
        'name' => 'Existing User',
        'role_id' => 6
    ]);

    SocialAccount::create([
        'user_id' => $user->id,
        'provider' => 'azure',
        'provider_user_id' => 'ms-456',
        'access_token' => 'existing-token'
    ]);
    
    $mockUser = Mockery::mock('Laravel\Socialite\Two\User');
    $mockUser->shouldReceive('getId')->andReturn('ms-456');
    $mockUser->shouldReceive('getEmail')->andReturn('existing@example.com');
    $mockUser->shouldReceive('getName')->andReturn('Existing User');
    $mockUser->token = 'updated-token';
    $mockUser->refreshToken = 'updated-refresh';
    $mockUser->expiresIn = 3600;

    Socialite::shouldReceive('driver')->with('azure')->andReturn(Mockery::mock('Laravel\Socialite\Contracts\Provider', [
        'user' => $mockUser
    ]));

    $response = $this->get(route('auth.microsoft.callback'));

    $this->assertAuthenticatedAs($user);
    $response->assertRedirect('/dashboard');
    $response->assertSessionHas('success', 'Welcome back, Existing User!');
});

test('logout requires a post request', function () {
    $user = User::factory()->create(['role_id' => 6]);

    $response = $this->actingAs($user)->get(route('logout'));
    $response->assertStatus(405); // Method Not Allowed for GET if it's defined as POST

    $response = $this->actingAs($user)->post(route('logout'));
    $this->assertGuest();
});
