<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MessageModel extends Model
{
    /** @use HasFactory<\Database\Factories\MessageModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "messages";

    /**
     * Get the sender associated with the MessageModel
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function sender()
    {
        return $this->belongsTo(UserModel::class, 'sender_id', 'id');
    }

    public function attachments()
    {
        return $this->hasMany(MessageAttachmentModel::class, 'message_id', 'id');
    }
}
