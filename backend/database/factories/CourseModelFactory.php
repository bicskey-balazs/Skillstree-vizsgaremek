<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use App\Models\CategoryModel;
use App\Models\UserModel;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\CourseModel>
 */
class CourseModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "course_name" => fake()->text(255),
            "category_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "owner_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "max_level" => fake()->numberBetween(0,99999),
            "membercount" => fake()->numberBetween(0,99999),
            "price" => fake()->randomFloat(),
            "primary_color" => "#000000",
            "secondary_color" => "#000000",
            "description" => fake()->text(1023),
            "preview_video_url" => fake()->text(512),
            "course_logo" => fake()->text(255),
            "banner_img" => fake()->text(255),
            "design_img" => fake()->text(255),
            "side_img" => fake()->text(255),
            "pay_interval" => fake()->text(15),
        ];
    }
}
