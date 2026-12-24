<script lang="ts">
    import { resolve } from "$app/paths";
    import type { Post, ClassProp } from "$lib/types";

    let {
        slug,
        title,
        summary,
        date,
        read_time,
        class: klass = "",
    }: Post & ClassProp = $props();

    function formatDate(value: string): string {
        const parsed = new Date(value);
        if (Number.isNaN(parsed.getTime())) return value;

        return parsed.toLocaleDateString("es-ES", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    }
</script>

<article class="bg-zinc-800 rounded-xl overflow-hidden border border-zinc-700 {klass}">
    <div class="p-6">
        <a href={resolve("/blog/[slug]", { slug })}>
            <div class="flex items-center gap-2 text-sm text-zinc-400 mb-4">
                <span>{formatDate(date)}</span>
                <span>•</span>
                <span>{read_time} min</span>
            </div>

            <h3 class="text-xl font-bold mb-2">
                {title}
            </h3>

            {#if summary}
                <p class="text-zinc-400 md:text-lg mb-4">
                    {summary}
                </p>
            {/if}
        </a>
    </div>
</article>