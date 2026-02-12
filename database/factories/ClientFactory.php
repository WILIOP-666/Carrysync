<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use App\Models\User; // Jangan lupa import model User

class ClientFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => $this->faker->name(),
            'email' => $this->faker->unique()->safeEmail(),
            // Ini akan otomatis membuat User baru untuk mengisi assignee_id
            'assignee_id' => User::factory(), 
            'rating' => $this->faker->numberBetween(1, 5),
            'dob' => $this->faker->date(),
        ];
    }
}