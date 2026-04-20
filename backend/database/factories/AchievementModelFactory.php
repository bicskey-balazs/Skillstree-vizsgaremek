<?php

namespace Database\Factories;

use App\Models\UserCourseProfileModel;
use App\Models\AchievementTypeModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\AchievementModel>
 */
class AchievementModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "user_course_profile_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "achievement_type_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "name_color" => "#000000",
            "name_icon_url" => "https://dummy.com/fake"
        ];
    }
}
