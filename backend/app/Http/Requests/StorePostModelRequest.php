<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePostModelRequest extends FormRequest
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
            "sender_id" => "required|integer|numeric|exists:user_course_profiles,id",
            "feed_id" => "required|integer|numeric|exists:feeds,id",
            "text_content" => "required|string|max:1024",
            "content_type" => "required|string|max:16",
            "content_url" => "required|string|max:512"
        ];
    }
}
