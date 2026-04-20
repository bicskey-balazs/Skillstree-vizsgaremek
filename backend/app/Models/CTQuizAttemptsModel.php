<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CTQuizAttemptsModel extends Model
{
    /** @use HasFactory<\Database\Factories\CTQuizAttemptsModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "ct_quiz_attempts";
}
