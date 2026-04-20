<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCourseModelRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            "category_id" => "integer|numeric|exists:categories,id",
            "owner_id" => "integer|numeric|exists:users,id",
            "course_name" => "string|max:255",
            "side_img" => "string|max:255",
            "primary_color" => "string|max:7",
            "secondary_color" => "string|max:7",
            "description" => "string|max:1024",
            "max_level" => "integer|numeric",
            "preview_video_url" => "string|max:512",
            "course_logo" => "string|max:255",
            "banner_img" => "string|max:255",
            "design_img" => "string|max:255",
            "membercount" => "integer|numeric|min:0",
            "price" => "numeric",
            "pay_interval" => "string|max:255",
        ];
    }
}
