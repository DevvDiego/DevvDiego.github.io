<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PostController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Post::query()->latest('date');

        // Filter by some field
        // if ($request->filled('technology')) {
        //     $query->whereJsonContains(
        //         'technology',
        //         $request->string('technology')->toString()
        //     );
        // }

        $perPage = min(max((int) $request->integer('per_page', 10), 1), 50);

        return response()->json([
            'status' => 'success',
            'data' => $query->paginate($perPage),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:posts,slug'],
            'author' => ['required', 'string', 'max:255'],
            'summary' => ['nullable', 'string', 'max:255'],
            'content' => ['required', 'array', 'min:1'],
            'conclusion' => ['required', 'string', 'max:255'],
            'tags' => ['nullable', 'array'],
            'tags.*' => ['string', 'max:50'],
            'date' => ['required', 'date'],
            'technology' => ['nullable', 'array'],
            'technology.*' => ['string', 'max:100'],
            'read_time' => ['required', 'integer', 'min:1'],
        ]);

        $validated['slug'] = $this->resolveUniqueSlug(
            $validated['slug'] ?? $validated['title']
        );

        $post = Post::query()->create($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Post creado correctamente',
            'data' => $post,
        ], 201);
    }

    public function show(Post $post): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => $post,
        ]);
    }

    public function update(Request $request, Post $post): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'slug' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('posts', 'slug')->ignore($post->id),
            ],
            'author' => ['sometimes', 'required', 'string', 'max:255'],
            'summary' => ['nullable', 'string', 'max:255'],
            'content' => ['sometimes', 'required', 'array', 'min:1'],
            'conclusion' => ['sometimes', 'required', 'string', 'max:255'],
            'tags' => ['nullable', 'array'],
            'tags.*' => ['string', 'max:50'],
            'date' => ['sometimes', 'required', 'date'],
            'technology' => ['nullable', 'array'],
            'technology.*' => ['string', 'max:100'],
            'read_time' => ['sometimes', 'required', 'integer', 'min:1'],
        ]);

        if (array_key_exists('slug', $validated)) {
            $validated['slug'] = $this->resolveUniqueSlug($validated['slug'], $post->id);
        }

        $post->update($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Post actualizado correctamente',
            'data' => $post->fresh(),
        ]);
    }

    public function destroy(Post $post): JsonResponse
    {
        $post->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Post eliminado correctamente',
        ]);
    }

    private function resolveUniqueSlug(string $source, ?int $ignoreId = null): string
    {
        $baseSlug = Str::slug($source);
        $slug = $baseSlug !== '' ? $baseSlug : 'post';
        $counter = 2;

        while (
            Post::query()
                ->where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}