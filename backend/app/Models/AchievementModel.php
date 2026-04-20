<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AchievementModel extends Model
{
    /** @use HasFactory<\Database\Factories\AchievementModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "achievements";
}
