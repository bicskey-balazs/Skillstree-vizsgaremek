<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\UserModel>
 */
class UserModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "profile_picture" => "profile_pictures/default.jpg",
            "name" => fake()->text(255),
            "email" => fake()->text(255),
            "password" =>fake()->password(8,42),
            "isadmin" => fake()->boolean(),
            "coursecreatenumber" => fake()->numberBetween(0,99)
        ];
    }
}
