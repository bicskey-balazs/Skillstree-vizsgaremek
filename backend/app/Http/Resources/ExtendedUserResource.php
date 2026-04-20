<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ExtendedUserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            "id" => $this->id,
            "name" => $this->name,
            "email" => $this->email,
            "email_verified_at" => $this->email_verified_at,
            "password" => $this->password,
            "remember_token" => $this->remember_token,
            "created_at" => $this->created_at,
            "updated_at" => $this->updated_at,
            "profile_picture" => $this->profile_picture,
            "isadmin" => $this->isadmin,
            "coursecreatenumber" => $this->coursecreatenumber,
            "user_course_profiles" => $this->user_course_profiles
        ];
    }
}
