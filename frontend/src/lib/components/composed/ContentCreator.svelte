<script lang="ts">
    import Label from '../base/Label.svelte';
    import Textarea from './form/Textarea.svelte';
    import Modal from '../base/Modal.svelte';
    import Select from './form/Select.svelte';
    import Danger from '$lib/assets/icons/danger.svelte';
    import Edit from '$lib/assets/icons/edit.svelte';
    import type { ContentBlock } from '$lib/types';

    // Lo dejamos asi para que despues se agreguen bloques
    // sin texto, esto extrae los que tienen texto
    // luego refactorizar a algo centralizado.
    type TextBlockType = 'paragraph' | 'subtitle' | 'tip';
    type TextBlock = Extract<ContentBlock, { type: TextBlockType }>;

    let {
        postContent = $bindable<ContentBlock[]>([]),
        label,
    }: {
        postContent?: ContentBlock[];
        label?: string;
    } = $props();

    const BLOCK_OPTIONS: { value: TextBlockType; label: string }[] = [
        { value: 'paragraph', label: '📝 Paragraph' },
        { value: 'subtitle', label: '📖 Subtitle' },
        { value: 'tip', label: '💡 Tip' },
    ];

    let modalOpen = $state(false);
    let editingIndex = $state<number | null>(null);
    let blockType = $state<TextBlockType>('paragraph');
    let blockText = $state('');
    let deleteCooldown = $state(false);

    const isEditing = $derived(editingIndex !== null);

    function isTextBlock(block: ContentBlock): block is TextBlock {
        return block.type === 'paragraph' || block.type === 'subtitle' || block.type === 'tip';
    }

    function openAddModal() {
        editingIndex = null;
        blockType = 'paragraph';
        blockText = '';
        modalOpen = true;
    }

    function openEditModal(index: number) {
        const block = postContent[index];
        if (!block || !isTextBlock(block)) return;

        editingIndex = index;
        blockType = block.type;
        blockText = block.text;
        modalOpen = true;
    }

    function closeModal() {
        modalOpen = false;
        editingIndex = null;
        blockText = '';
    }

    function saveBlock() {
        const current = postContent ?? [];
        const nextBlock: TextBlock = { type: blockType, text: blockText };

        postContent =
            editingIndex === null
                ? [...current, nextBlock]
                : current.map((item, i) => (i === editingIndex ? nextBlock : item));

        closeModal();
    }

    function deleteBlock(index: number) {
        if (deleteCooldown) return;

        postContent = (postContent ?? []).filter((_, i) => i !== index);
        deleteCooldown = true;

        setTimeout(() => {
            deleteCooldown = false;
        }, 1200);
    }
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


<Modal
    open={modalOpen}
    title={isEditing ? 'Modify a content block' : 'Add new content block'}
>
    <Select
        bind:value={blockType}
        class="pr-8 bg-zinc-700 border border-zinc-600 text-white mb-4"
    >
        {#each BLOCK_OPTIONS as option}
            <option value={option.value}>{option.label}</option>
        {/each}
    </Select>

    <Textarea
        id="blockText"
        label="Texto"
        rows={6}
        bind:value={blockText}
    />

    <div class="flex gap-2 justify-end mt-4">
        <button
            type="button"
            onclick={closeModal}
            class="px-4 py-2 text-zinc-300 hover:text-white"
        >
            Cancel
        </button>
        <button
            type="button"
            onclick={saveBlock}
            class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
            {isEditing ? 'Finish changes' : 'Add Block'}
        </button>
    </div>
</Modal>

{#if label}
    <Label>{label}</Label>
{/if}

<article class="max-w-3xl w-full bg-zinc-800/50 rounded-xl border border-zinc-700/30 p-8">
    <div class="mb-6">
        <button
            type="button"
            onclick={openAddModal}
            class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
        >
            Add Content Block
        </button>
    </div>

    <div class="article-content space-y-6">
        {#each postContent as item, index}

            <div class="border border-zinc-600/50 rounded-lg p-4 relative group">
                <div class="absolute -top-2 right-2 flex flex-row gap-2">

                    <button
                        type="button"
                        disabled={deleteCooldown}
                        onclick={() => deleteBlock(index)}
                        aria-label="Delete block"
                        class="w-7 h-7 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs disabled:opacity-40"
                    >
                        <Danger />
                    </button>

                    {#if isTextBlock(item)}
                        <button
                            type="button"
                            onclick={() => openEditModal(index)}
                            aria-label="Edit block"
                            class="w-7 h-7 bg-blue-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs"
                        >
                            <Edit />
                        </button>
                    {/if}

                </div>

                {#if item.type === 'paragraph'}
                    {@render paragraph(item)}
                {:else if item.type === 'subtitle'}
                    {@render subtitle(item)}
                {:else if item.type === 'tip'}
                    {@render tip(item)}
                {/if}

            </div>

        {:else}

            <div class="text-center py-8 text-zinc-500">
                <p>No content blocks yet. Click "Add Content Block" to start.</p>
            </div>

        {/each}
    </div>

</article>
