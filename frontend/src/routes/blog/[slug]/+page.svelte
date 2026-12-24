<script lang="ts">
    import type { ContentBlock, Post } from '$lib/types';

    let { data } = $props();

    let post: Post = $derived(data.post);

    let {
        title,
        technology,
        date,
        read_time,
        author,
        summary,
        content,
        conclusion,
        tags,
    } = $derived(post);

    function formatDate(value: string | number | Date): string {
        const parsed = value instanceof Date ? value : new Date(value);
        if (Number.isNaN(parsed.getTime())) return String(value);

        return parsed.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    }

    function normalizeList(value: unknown): string[] {
        if (Array.isArray(value)) {
            return value.map((item) => String(item).trim()).filter(Boolean);
        }
        if (typeof value === 'string') {
            return value.split(',').map((item) => item.trim()).filter(Boolean);
        }
        return [];
    }

    let techList = $derived(normalizeList(technology));
    let tagList = $derived(normalizeList(tags));
</script>

{#snippet paragraph(item: Extract<ContentBlock, { type: 'paragraph' }>)}
    <p class="text-zinc-300 leading-relaxed whitespace-pre-line mb-4">{item.text}</p>
{/snippet}

{#snippet subtitle(item: Extract<ContentBlock, { type: 'subtitle' }>)}
    <h2 class="text-2xl font-semibold pt-8 mt-8 border-t border-zinc-700/50 mb-4">
        {item.text}
    </h2>
{/snippet}

{#snippet tip(item: Extract<ContentBlock, { type: 'tip' }>)}
    <div class="bg-zinc-800/80 p-4 rounded-lg border-l-4 border-blue-500 mb-6">
        <p class="text-zinc-200 italic">💡 {item.text}</p>
    </div>
{/snippet}

{#snippet codeBlock(item: Extract<ContentBlock, { type: 'code' }>)}
    <div class="bg-zinc-900 p-4 rounded-lg mb-6">
        {#if item.language}
            <div class="flex justify-between items-center mb-2">
                <span class="text-zinc-400 text-sm">{item.language}</span>
            </div>
        {/if}
        <pre class="overflow-x-auto"><code class="text-zinc-200 text-sm">{item.code}</code></pre>
    </div>
{/snippet}

{#snippet markdownBlock(item: Extract<ContentBlock, { type: 'markdown' }>)}
    <div class="bg-zinc-900/60 p-4 rounded-lg border border-zinc-700/40 mb-6">
        <pre class="whitespace-pre-wrap text-zinc-200 text-sm">{item.content}</pre>
    </div>
{/snippet}

<main class="bg-zinc-900 text-zinc-100 min-h-screen flex items-center justify-center p-4 py-28">
    <article
        class="max-w-3xl w-full rounded-none md:rounded-xl p-4 md:p-8
            bg-transparent md:bg-zinc-800/50
            border-0 md:border md:border-zinc-700/30
            transition-all duration-300"
    >
        <!-- Encabezado -->
        <header class="mb-10">
            <div class="flex flex-wrap items-center gap-2 text-sm text-zinc-400 mb-4">
                {#each techList as tech}
                    <span class="bg-blue-600/20 text-blue-300 px-3 py-1 rounded-full">
                        {tech}
                    </span>
                {/each}
                <span>•</span>
                <span>{formatDate(date)}</span>
                <span>•</span>
                <span>{read_time} min</span>
            </div>

            <h1 class="text-4xl font-bold mb-4">
                {title}
            </h1>

            <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-zinc-700 rounded-full flex items-center justify-center">
                    <i class="fas fa-user text-zinc-300"></i>
                </div>
                <div>
                    <p class="font-medium">{author}</p>
                </div>
            </div>
        </header>

        {#if summary}
            <p class="text-zinc-300 leading-relaxed mb-4">
                {summary}
            </p>
        {/if}

        <!-- Contenido del artículo -->
        <div class="article-content space-y-6">
            {#each content as item}
                {#if item.type === 'paragraph'}
                    {@render paragraph(item)}
                {:else if item.type === 'subtitle'}
                    {@render subtitle(item)}
                {:else if item.type === 'tip'}
                    {@render tip(item)}
                {:else if item.type === 'code'}
                    {@render codeBlock(item)}
                {:else if item.type === 'markdown'}
                    {@render markdownBlock(item)}
                {/if}
            {/each}

            {#if conclusion}
                <!-- Conclusion -->
                <div class="bg-emerald-900/20 p-5 rounded-lg border border-emerald-700/30 mt-8">
                    <h3 class="font-semibold text-emerald-300 flex items-center gap-2">
                        <i class="fas fa-lightbulb"></i> Conclusión
                    </h3>
                    <p class="text-zinc-300 mt-2 whitespace-pre-line">
                        {conclusion}
                    </p>
                </div>
            {/if}

        </div>

        <!-- Etiquetas -->
        {#if tagList.length > 0}
            <div class="flex flex-wrap gap-2 mt-10 pt-8 border-t border-zinc-700/50">
                {#each tagList as tag}
                    <span class="bg-zinc-700/50 text-zinc-300 px-3 py-1 rounded-full text-sm">
                        {tag}
                    </span>
                {/each}
            </div>
        {/if}
    </article>
</main>


<style>
    pre {
        white-space: pre-wrap;
        word-wrap: break-word;
    }
    
    code {
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 0.9em;
    }
</style>