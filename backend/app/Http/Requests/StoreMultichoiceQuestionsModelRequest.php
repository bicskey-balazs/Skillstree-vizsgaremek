<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMultichoiceQuestionsModelRequest extends FormRequest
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
            "question" => "required|string|max:255",
            "correct_answer" => "required|string|max:255",
            "quiz_id" => "required|integer|numeric|exists:quizes,id",
            "explanation" => "required|string|max:512"
        ];
    }
}
