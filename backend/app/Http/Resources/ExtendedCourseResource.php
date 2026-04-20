<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ExtendedCourseResource extends JsonResource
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
            "course_name" => $this->course_name,
            'course_logo' => $this->course_logo,
            "created_at" => $this->created_at,
            "updated_at" => $this->updated_at,
            "category_id" => $this->category_id,
            "owner_id" => $this->owner_id,
            "max_level" => $this->max_level,
            "membercount" => $this->membercount,
            "price" => $this->price,
            "primary_color" => $this->primary_color,
            "secondary_color" => $this->secondary_color,
            "description" => $this->description,
            "preview_video_url" => $this->preview_video_url,
            "banner_img" => $this->banner_img,
            "design_img" => $this->design_img,
            "side_img" => $this->side_img,
            "pay_interval" => $this->pay_interval,
            "owner_name" => $this->owner->name,
            "owner_profile_picture" => $this->owner->profile_picture,
            "course_category" => $this->category->name
        ];
    }
}
