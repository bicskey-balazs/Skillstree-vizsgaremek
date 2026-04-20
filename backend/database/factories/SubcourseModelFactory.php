<?php

namespace Database\Factories;

use App\Models\CourseModel;
use App\Models\LessonModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\SubcourseModel>
 */
class SubcourseModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "unlock_lesson_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "index" => 0,
            "course_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "image_url" => fake()->text(512),
            "name" => fake()->text(255)
        ];
    }
}
