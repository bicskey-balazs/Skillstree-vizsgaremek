<?php

namespace Database\Factories;

use App\Models\CourseModel;
use App\Models\UserCourseProfileModel;
use App\Models\UserModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\UserCourseProfileModel>
 */
class UserCourseProfileModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "user_id" => UserModel::factory(),
            "course_id" => CourseModel::factory(),
            "nickname" => fake()->text(255)
        ];
    }
}
