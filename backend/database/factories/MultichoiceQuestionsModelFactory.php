<?php

namespace Database\Factories;

use App\Models\QuizModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\MultichoiceQuestionsModel>
 */
class MultichoiceQuestionsModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "question" => fake()->text(255),
            "correct_answer" => fake()->text(255),
            "quiz_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "explanation" => fake()->text(512),
        ];
    }
}
