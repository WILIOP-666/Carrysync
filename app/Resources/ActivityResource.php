<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ActivityResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->activity_id,
            'type' => $this->activity_type,
            'title' => $this->title,
            'description' => $this->description,
            'user' => [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'avatar' => $this->user->avatar ?? null,
            ],
            'stage' => $this->when($this->stage, [
                'id' => $this->stage?->stage_id,
                'name' => $this->stage?->stage_name,
            ]),
            'metadata' => $this->metadata,
            'attachments' => ActivityAttachmentResource::collection($this->whenLoaded('attachments')),
            'created_at' => $this->created_at->format('d D, M Y h:i A'),
            'updated_at' => $this->updated_at->format('d D, M Y h:i A'),
            
            // Type-specific data
            'email_data' => $this->when($this->activity_type === 'email', [
                'subject' => $this->title,
                'body' => $this->description,
                'recipients' => $this->metadata['recipients'] ?? [],
                'cc' => $this->metadata['cc'] ?? [],
            ]),
            
            'stage_move_data' => $this->when($this->activity_type === 'stage_move', [
                'from_stage' => $this->metadata['from_stage_name'] ?? null,
                'to_stage' => $this->metadata['to_stage_name'] ?? null,
            ]),
        ];
    }
}