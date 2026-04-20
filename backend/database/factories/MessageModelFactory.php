<?php

namespace Database\Factories;

use App\Models\DirectChatModel;
use App\Models\TextChannelModel;
use App\Models\UserModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\MessageModel>
 */
class MessageModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "textcontent" => fake()->text(1024),
            "sender_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "direct_chat_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "text_channel_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"])
        ];
    }
}
