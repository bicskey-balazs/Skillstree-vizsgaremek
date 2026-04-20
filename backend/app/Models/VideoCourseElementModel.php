<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VideoCourseElementModel extends Model
{
    /** @use HasFactory<\Database\Factories\VideoCourseElementModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "video_course_elements";
}
