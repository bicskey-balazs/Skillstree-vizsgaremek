<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LessonModel extends Model
{
    /** @use HasFactory<\Database\Factories\LessonModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "lessons";

    /**
     * Get all of the lessonresources for the LessonModel
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function lessonresources()
    {
        return $this->hasMany(LessonResourceModel::class, 'lesson_id', 'id');
    }
}
