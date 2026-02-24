<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ActivityAttachmentResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->attachment_id,
            'name' => $this->file_name,
            'type' => $this->file_type,
            'size' => $this->file_size,
            'formatted_size' => $this->formatted_size,
            'mime_type' => $this->mime_type,
            'url' => $this->url,
            'download_url' => $this->download_url,
            'created_at' => $this->created_at->format('Y-m-d H:i:s'),
        ];
    }
}