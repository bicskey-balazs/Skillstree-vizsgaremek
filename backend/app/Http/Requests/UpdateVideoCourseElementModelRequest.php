<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateVideoCourseElementModelRequest extends FormRequest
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
            "user_course_profile_id" => "integer|numeric|exists:user_course_profiles,id",
            "video_lesson_id" => "integer|numeric|exists:video_lessons,id",
            "resume_point" => "nullable"
        ];
    }
}
