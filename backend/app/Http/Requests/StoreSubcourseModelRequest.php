<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreSubcourseModelRequest extends FormRequest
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

    // "unlock_lesson_id" => "required|integer|numeric|exists:lessons,id",
    public function rules(): array
    {
        return [
            "unlock_lesson_id" => "required|integer|numeric",
            "index" => "required|integer|numeric",
            "course_id" => "required|integer|numeric|exists:courses,id",
            "image_url" => "required|string|max:512",
            "name" => "required|string|max:255",
        ];
    }
}
