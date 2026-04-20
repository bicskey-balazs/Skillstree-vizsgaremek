<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TextChannelModel extends Model
{
    /** @use HasFactory<\Database\Factories\TextChannelModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "text_channels";

    /**
     * Get all of the messages for the TextChannelModel
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function messages()
    {
        return $this->hasMany(MessageModel::class, 'text_channel_id', 'id');
    }

    /**
     * Get the course that owns the TextChannelModel
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function course()
    {
        return $this->belongsTo(CourseModel::class, 'course_id', 'id');
    }
}
