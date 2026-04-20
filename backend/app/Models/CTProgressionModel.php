<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CTProgressionModel extends Model
{
    /** @use HasFactory<\Database\Factories\CTProgressionModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "ct_progressions";
}
