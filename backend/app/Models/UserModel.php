<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class UserModel extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserModelFactory> */
    use HasFactory, Notifiable, HasApiTokens;

    protected $guarded = ["id"];

    protected $table = "users";

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Get all of the courses for the UserModel
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function courses()
    {
        return $this->hasMany(CourseModel::class, 'owner_id', 'id');
    }

    /**
     * Get all of the UserCourseProfiles for the UserModel
     *
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function UserCourseProfiles()
    {
        return $this->hasMany(UserCourseProfileModel::class, 'user_id', 'id');
    }

    
}
