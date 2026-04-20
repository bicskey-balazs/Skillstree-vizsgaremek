<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AchievementTypeModel extends Model
{
    /** @use HasFactory<\Database\Factories\AchievementTypeModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "achievement_types";
}
