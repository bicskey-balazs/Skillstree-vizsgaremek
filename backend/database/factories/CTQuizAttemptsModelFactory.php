<?php

namespace Database\Factories;

use App\Models\QuizModel;
use App\Models\UserCourseProfileModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\CTQuizAttemptsModel>
 */
class CTQuizAttemptsModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "correct_answer" => "C",
            "quiz_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "user_course_profile_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "explanation" => fake()->text(512)
        ];
    }
}
