<?php

namespace Database\Factories;

use App\Models\LessonModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\QuizModel>
 */
class QuizModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "lesson_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "name" => fake()->text(255),
            "pass_score" => fake()->numberBetween(0,999)
        ];
    }
}
