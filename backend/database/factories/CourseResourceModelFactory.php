<?php

namespace Database\Factories;

use App\Models\CourseModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\CourseResourceModel>
 */
class CourseResourceModelFactory extends Factory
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
            "format_type" => fake()->text(16),
            "resource_url" => fake()->text(512),
        ];
    }
}
