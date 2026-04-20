<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RegisterUserRequest extends FormRequest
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
            "profile_picture" => "required|string|max:512",
            "password" => "required|string",
            "email" => "required|string|email|unique:users,email",
            "name" => "required|string",
            "isadmin" => "required|boolean",
            "coursecreatenumber" => "required|integer|numeric|min:0",
            "profile_picture" => "nullable|image|mimes:jpeg,png,jpg,webp|max:2048",
        ];
    }
}
