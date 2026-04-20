<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LessonResourceModel extends Model
{
    /** @use HasFactory<\Database\Factories\LessonResourceModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "lesson_resources";
}
