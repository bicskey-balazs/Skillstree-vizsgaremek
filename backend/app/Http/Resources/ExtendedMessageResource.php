<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ExtendedMessageResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            "id" => $this->id,
            "textcontent" => $this->textcontent,
            "sender" => $this->sender,
            'attachments' => $this->attachments,
            "direct_chat_id" => $this->direct_chat_id,
            "text_channel_id" => $this->text_channel_id,
            "created_at" => $this->created_at,
            "updated_at" => $this->updated_at
        ];
    }
}
