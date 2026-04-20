<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTextChannelModelRequest extends FormRequest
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
            "course_id" => "required|integer|numeric|exists:courses,id",
            "unlock_lesson_id" => "required|integer|numeric|exists:lessons,id",
            "channel_name" => "required|string|max:255",
            "restrictions" => "required|string|max:255"
        ];
    }
}
