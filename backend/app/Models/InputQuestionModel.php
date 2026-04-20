<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InputQuestionModel extends Model
{
    /** @use HasFactory<\Database\Factories\InputQuestionModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "input_questions";
}
