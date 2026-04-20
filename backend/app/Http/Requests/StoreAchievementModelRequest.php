<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAchievementModelRequest extends FormRequest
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
            "user_course_profile_id" => "required|integer|exists:user_course_profiles,id",
            "achievement_type_id" => "required|integer|exists:achievement_types,id",
            "name_color" => "required|string|max:7",
            "name_icon_url" => "required|string|max:512"
        ];
    }
}
