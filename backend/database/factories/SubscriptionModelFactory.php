<?php

namespace Database\Factories;

use App\Models\CourseModel;
use App\Models\SubscriptionModel;
use App\Models\UserModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\SubscriptionModel>
 */
class SubscriptionModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "transaction_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "user_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "duration" => fake()->numberBetween(0,100000),
            "created_date" => fake()->dateTime(),
            "expiry_date" => fake()->dateTime(),
            "type" => fake()->text(255),
            "course_id" => CourseModel::factory(),
            "available_course_to_create_number" => fake()->numberBetween(0,10000)
        ];
    }
}
