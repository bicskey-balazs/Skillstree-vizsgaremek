<?php

namespace Database\Factories;

use App\Models\MessageModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\MessageAttachmentModel>
 */
class MessageAttachmentModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "message_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "type" => fake()->text(32),
            "url" => fake()->text(512)
        ];
    }
}
