<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CourseResourceModel extends Model
{
    /** @use HasFactory<\Database\Factories\CourseResourceModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "course_resources";
}
