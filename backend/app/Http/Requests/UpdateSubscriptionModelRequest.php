<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSubscriptionModelRequest extends FormRequest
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
            "transactions_id" => "integer|numeric|exists:transactions,id",
            "user_id" => "integer|numeric|exists:users,id",
            "duration" => "integer|numeric",
            "created_date" => "date",
            "expiry_date" => "date",
            "type" => "string|max:255",
            "course_id" => "integer|numeric|exists:courses,id",
            "available_course_to_create_number" => "integer|numeric"
        ];
    }
}
