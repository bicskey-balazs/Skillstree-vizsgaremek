<?php

namespace Database\Factories;

use App\Models\CTProgressionModel;
use App\Models\LessonModel;
use App\Models\UserCourseProfileModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\CTProgressionModel>
 */
class CTProgressionModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "user_course_profile_id" => UserCourseProfileModel::factory(),
            "lesson_id" => LessonModel::factory(),
            "isfinished" => fake()->boolean(),
        ];
    }
}
