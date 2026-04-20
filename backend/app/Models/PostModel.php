<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PostModel extends Model
{
    /** @use HasFactory<\Database\Factories\PostModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "posts";
}
