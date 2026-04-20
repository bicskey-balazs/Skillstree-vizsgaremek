<?php

namespace Database\Factories;

use App\Models\MultichoiceQuestionsModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\MultichoiceOptionsModel>
 */
class MultichoiceOptionsModelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            "multichoice_question_id" => fake()->numberBetween(1,$_ENV["FACTORY_ITEM_DB"]),
            "option_string" => fake()->text(512)
        ];
    }
}
