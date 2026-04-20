<?php

namespace Database\Factories;

use App\Models\SubcourseModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\LessonModel>
 */
class LessonModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "index" => 0,
            "subcourse_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "name" => fake()->text(255),
            "description" => fake()->text(512),
            "xp" => fake()->numberBetween(0,1000000),
        ];
    }
}
