<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TokenResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var NewAccessToken $newToken */
        $newToken = $this->resource;

        return [
            'access_token' => $newToken->plainTextToken,
            'expires_at' => $newToken->accessToken->expires_at?->timestamp,
            'token_type' => 'Bearer',
        ];
    }
}
