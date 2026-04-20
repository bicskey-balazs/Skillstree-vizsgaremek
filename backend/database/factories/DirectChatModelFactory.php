<?php

namespace Database\Factories;

use App\Models\DirectChatModel;
use App\Models\UserModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\DirectChatModel>
 */
class DirectChatModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "sender_id" => UserModel::factory(),
            "receiver" => UserModel::factory()
        ];
    }
}
