<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCTQuizAttemptsModelRequest extends FormRequest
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
            "quiz_id" => "required|integer|numeric|exists:quizes,id",
            "user_course_profile_id" => "required|integer|numeric|exists:user_course_profiles,id",
            "correct_answer" => "required|string|max:4",
            "explanation" => "required|string|max:512"
        ];
    }
}
