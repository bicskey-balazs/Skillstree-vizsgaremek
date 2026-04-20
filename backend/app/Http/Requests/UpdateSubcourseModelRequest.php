<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSubcourseModelRequest extends FormRequest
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
            "unlock_lesson_id" => "integer|numeric",
            "index" => "integer|numeric",
            "course_id" => "integer|numeric|exists:courses,id",
            "image_url" => "string|max:512",
            "name" => "string|max:255",
        ];
    }
}
