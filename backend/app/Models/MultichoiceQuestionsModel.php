<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MultichoiceQuestionsModel extends Model
{
    /** @use HasFactory<\Database\Factories\MultichoiceQuestionsModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "multichoice_questions";
}
