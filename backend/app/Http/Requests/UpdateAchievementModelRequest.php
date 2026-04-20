<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAchievementModelRequest extends FormRequest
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
            "user_course_profile_id" => "integer|exists:user_course_profiles,id",
            "achievement_type_id" => "integer|exists:achievement_types,id",
            "name_color" => "string|max:7",
            "name_icon_url" => "string|max:512"
        ];
    }
}
