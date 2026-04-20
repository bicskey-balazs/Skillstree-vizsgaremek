<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DirectChatModel extends Model
{
    /** @use HasFactory<\Database\Factories\DirectChatModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "direct_chats";
}
