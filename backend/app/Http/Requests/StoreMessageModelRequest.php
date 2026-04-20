<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMessageModelRequest extends FormRequest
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
            "textcontent" => "nullable|string|max:1024",
            "sender_id" => "required|integer|numeric|exists:users,id",
            "direct_chat_id" => "nullable|integer|numeric|exists:direct_chats,id",
            "text_channel_id" => "nullable|integer|numeric|exists:text_channels,id",
            'attachment_path' => 'nullable|string',
        ];
    }
}
