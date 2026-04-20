<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VideoLessonModel extends Model
{
    /** @use HasFactory<\Database\Factories\VideoLessonModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "video_lessons";
}
