<?php

namespace Database\Factories;

use App\Models\CourseModel;
use App\Models\LessonModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\TextChannelModel>
 */
class TextChannelModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "course_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "unlock_lesson_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "channel_name" => fake()->text(255),
            "restrictions" => fake()->text(255),
        ];
    }
}
