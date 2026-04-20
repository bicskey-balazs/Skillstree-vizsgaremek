<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FeedModel extends Model
{
    /** @use HasFactory<\Database\Factories\FeedModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "feeds";
}
