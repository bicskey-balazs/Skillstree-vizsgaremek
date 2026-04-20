<?php

namespace Database\Factories;

use App\Models\LessonModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\VideoLessonModel>
 */
class VideoLessonModelFactory extends Factory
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
            "video_url" => fake()->text("512")
        ];
    }
}
