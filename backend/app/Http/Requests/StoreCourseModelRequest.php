<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCourseModelRequest extends FormRequest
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
            "category_id" => "required|integer|numeric|exists:categories,id",
            "owner_id" => "required|integer|numeric|exists:users,id",
            "course_name" => "required|string|max:255",
            "primary_color" => "required|string|max:7",
            "secondary_color" => "required|string|max:7",
            "description" => "required|string|max:1024",
            "preview_video_url" => "required|string|max:512",
            'course_logo' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5048',
            'banner_img'  => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5048',
            'design_img'  => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5048',
            'side_img'    => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5048',
            "max_level" => "required|integer|numeric",
            "membercount" => "required|integer|numeric|min:0",
            "price" => "required|numeric",
            "pay_interval" => "required|string|max:255",
        ];

        /*
            'course_logo' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'banner_img'  => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5048',
            'design_img'  => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'side_img'    => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        */
    }
}
