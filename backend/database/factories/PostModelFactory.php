<?php

namespace Database\Factories;

use App\Models\FeedModel;
use App\Models\UserCourseProfileModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\PostModel>
 */
class PostModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "sender_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "feed_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "text_content" => fake()->text(1024),
            "content_type" => fake()->text(16),
            "content_url" => fake()->text(512)
        ];
    }
}
