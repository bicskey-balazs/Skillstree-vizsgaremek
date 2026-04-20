<?php

namespace Database\Factories;

use App\Models\UserModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\TransactionModel>
 */
class TransactionModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "user_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "amount" => fake()->randomFloat(null,0,9999999),
            "currency" => fake()->currencyCode(),
            "status" => fake()->text(255) 
        ];
    }
}
