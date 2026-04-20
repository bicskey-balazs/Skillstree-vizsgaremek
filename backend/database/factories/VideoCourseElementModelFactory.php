<?php

namespace Database\Factories;

use App\Models\UserCourseProfileModel;
use App\Models\VideoLessonModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\VideoCourseElementModel>
 */
class VideoCourseElementModelFactory extends Factory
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
            "video_lesson_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "resume_point" => fake()->time(),
        ];
    }
}
