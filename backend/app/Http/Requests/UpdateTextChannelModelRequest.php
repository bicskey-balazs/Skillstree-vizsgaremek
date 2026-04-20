<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTextChannelModelRequest extends FormRequest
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
            "course_id" => "integer|numeric|exists:courses,id",
            "unlock_lesson_id" => "integer|numeric|exists:lessons,id",
            "channel_name" => "string|max:255",
            "restrictions" => "string|max:255"
        ];
    }
}
