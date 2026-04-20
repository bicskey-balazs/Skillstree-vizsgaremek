<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateInputQuestionModelRequest extends FormRequest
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
            "profile_picture" => "string|max:512",
            "password" => "string",
            "email" => "string|email|unique:users,email",
            "name" => "string",
            "isadmin" => "boolean",
            "coursecreatenumber" => "integer|numeric|min:0"
        ];
    }
}
