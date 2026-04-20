<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EmojiModel extends Model
{
    /** @use HasFactory<\Database\Factories\EmojiModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "emojis";
}
