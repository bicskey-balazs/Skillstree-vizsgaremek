<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SubcourseModel extends Model
{
    /** @use HasFactory<\Database\Factories\SubcourseModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "subcourses";

    /**
     * Get all of the lessons for the SubcourseModel
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function lessons()
    {
        return $this->hasMany(LessonModel::class, 'subcourse_id', 'id');
    }
}
