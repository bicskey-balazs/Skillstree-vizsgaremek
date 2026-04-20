<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MessageAttachmentModel extends Model
{
    /** @use HasFactory<\Database\Factories\MessageAttachmentModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "message_attachments";
}
