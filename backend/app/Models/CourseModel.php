<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CourseModel extends Model
{
    /** @use HasFactory<\Database\Factories\CourseModelFactory> */
    use HasFactory;

    protected $guarded = ["id"];

    protected $table = "courses";

    /**
     * Get the Category that owns the CourseModel
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function Category()
    {
        return $this->belongsTo(CategoryModel::class, 'category_id', 'id');
    }

    /**
     * Get all of the UserCourseProfiles for the CourseModel
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function UserCourseProfiles()
    {
        return $this->hasMany(UserCourseProfileModel::class, 'course_id', 'id');
    }

    /**
     * Get the owner that owns the CourseModel
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function owner()
    {
        return $this->belongsTo(UserModel::class, 'owner_id', 'id');
    }

   /**
    * Get the textchannel associated with the CourseModel
    *
    * @return \Illuminate\Database\Eloquent\Relations\HasMany
    */
    public function textchannel()
    {
        return $this->hasMany(TextChannelModel::class, 'course_id', 'id');
        
    }

    /**
     * Get all of the subcourses for the CourseModel
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function subcourses()
    {
        return $this->hasMany(SubcourseModel::class, 'course_id', 'id');
    }
}
