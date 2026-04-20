<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreLessonModelRequest extends FormRequest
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
            "index" => "required|integer|numeric",
            "subcourse_id" => "required|integer|numeric|exists:subcourses,id",
            "name" => "required|string|max:255",
            "description" => "required|string|max:512",
            "xp" => "required|integer|numeric"
        ];
    }
}
