<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UserCourseProfileModel extends Model
{
    /** @use HasFactory<\Database\Factories\UserCourseProfileModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "user_course_profiles";
}
