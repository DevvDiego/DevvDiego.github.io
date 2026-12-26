<script lang="ts">
    import Input from "$lib/components/composed/form/Input.svelte";
    import Select from "$lib/components/composed/form/Select.svelte";
    import Textarea from "$lib/components/composed/form/Textarea.svelte";
    import ContentCreator from "$lib/components/composed/ContentCreator.svelte";

    import { config } from "$lib/config";
    import { api, ApiError } from "$lib/services/ApiService";
    import type { FetchStatus, Post } from "$lib/types";

    let { data } = $props();


    const toDateInput = (v: unknown) => (v ? String(v).slice(0, 10) : "");


    const normalizeTags = (tags: Post["tags"]) =>
        Array.isArray(tags) ? tags.join(", ") : (tags ?? "");


    const parseTags = (text: string) =>
        text.split(",").map((t) => t.trim()).filter(Boolean);


    function formatApiError(err: unknown): string {
        if (err instanceof ApiError) {
            const payload = err.payload as { errors?: unknown } | undefined;
            const details = payload?.errors ? ` — ${JSON.stringify(payload.errors)}` : "";
            return `${err.status}: ${err.message}${details}`;
        }
        if (err instanceof Error) return err.message;
        return "Error desconocido al editar el post.";
    }


    function hydratePost(source: Post) {
        postData = { ...source, date: toDateInput(source.date) as Post["date"] };
        tagsInput = normalizeTags(source.tags);
    }


    function resetPostData() {
        postData = {
            ...data.post,
            date: toDateInput(data.post?.date) as unknown as Post["date"],
        };
        tagsInput = normalizeTags(data.post?.tags);
    }


    function generateSlug() {
        if (!postData.title) return;
        postData.slug = postData.title
            .toLowerCase()
            .replace(/[^\w ]+/g, "")
            .replace(/ +/g, "-");
    }



    let postData: Post = $state({} as Post);
    let tagsInput = $state("");
    let currentPostSlug = $state(data.current_post_slug as string);
    hydratePost(data.post);

    let errorDetails = $state("No details");
    let status: FetchStatus = $state({ success: false, error: false, loading: false });

    async function sendForm(event: SubmitEvent) {
        event.preventDefault();
        status = { loading: true, error: false, success: false };

        const token = sessionStorage.getItem("blog_jwt");
        if (!token) {
            status = { loading: false, error: true, success: false };
            errorDetails = "Not authorized.";
            return;
        }

        const payload = {
            title: postData.title,
            slug: postData.slug,
            technology: postData.technology,
            date: postData.date,
            read_time: Number(postData.read_time) || 1,
            author: postData.author,
            summary: postData.summary,
            content: postData.content,
            conclusion: postData.conclusion,
            tags: parseTags(tagsInput),
        };

        try {

            const res = await api.patch<Post>(
                `${config.API}/posts/${currentPostSlug}`,
                payload,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data) {
                hydratePost(res.data);
                currentPostSlug = res.data.slug ?? postData.slug;
            }

            status = { loading: false, error: false, success: true };

        } catch (err) {
            errorDetails = formatApiError(err);
            status = { loading: false, error: true, success: false };
            console.error("Error editando post:", err);
        }
    }
</script>

<svelte:head>
    <title>Editando post - Admin</title>
</svelte:head>

<main class="container py-24 mx-auto p-4 max-w-4xl">
    
    <header>
        <h1 class="text-2xl font-bold mb-6">Editando un post</h1>
    </header>

    {#if status.error}
      <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 relative">
        An error ocurred. Details: {errorDetails}
        <button class="absolute top-3 right-3" onclick={() => status.error = false}>x</button>
      </div>
    {/if}

    {#if status.success}
      <div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4 relative">
        Post correctly edited!
        <button class="absolute top-3 right-3" onclick={() => status.success = false}>x</button>
      </div>
    {/if}

    <form onsubmit={sendForm} class="space-y-6">
        
        <!-- Add technology badge -->

        <!-- 
            modify the paragraph content editor and so
            to be able to expand the editing content
            maybe using a textarea?
        -->

        <!-- 
            Add storing capabilities might be using localstorage
            or and also add file storing and uploading? (might be big feat.)
        -->

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-2">

                <Input 
                    type="text" id="title" label="Title" placeholder="Post title"
                    bind:value={postData.title} oninput={generateSlug} isRequired={true} >
                </Input>

            </div>

            <div class="space-y-2">

                <Input 
                    type="text" id="slug" label="Slug" placeholder="slug-for-the-post"
                    bind:value={postData.slug} isRequired={true} >
                </Input>

            </div>
        </div>

        <div class="grid grid-cols-2 items-end gap-4">
            <div class="space-y-2">

                <Input 
                    type="date" id="date" label="Date" placeholder="DD-MM-YYYY"
                    bind:value={postData.date} isRequired={true} >
                </Input>

            </div>

            <div class="space-y-2">

                <Select 
                    id="read_time" label="Tiempo de lectura" 
                    bind:value={postData.read_time}
                >
                    <option value="">Seleccionar un tiempo</option>
                    <option value="1">1 min</option>
                    <option value="2">2 min</option>
                    <option value="3">3 min</option>
                    <option value="4">4 min</option>
                    <option value="5">5 min</option>
                    <option value="7">7 min</option>
                    <option value="10">10 min</option>
                    <option value="15">15 min</option>
                    <option value="20">20 min</option>
                    <option value="25">25 min</option>
                </Select>

            </div>
        </div>

    
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-2">

                <Select 
                    id="category" label="Selecciona una categoria" isDisabled={true}
                    value=""
                >
                    <option value="">Categoría</option>
                    <option value="tecnologia">Tecnología</option>
                    <option value="tutoriales">Tutoriales</option>
                    <option value="noticias">Noticias</option>
                </Select>

            </div>

            <div class="space-y-2">

                <Input 
                    type="text" label="Etiquetas (separados por comas)" id="tags" bind:value={tagsInput} 
                    placeholder="svelte, javascript, webdev"
                >
                </Input>

            </div>
        </div>

        <div class="space-y-2">

            <Textarea 
                id="summary" label="Resumen"
                bind:value={postData.summary}
            ></Textarea>

        </div>

        <div class="space-y-2">
            <ContentCreator bind:postContent={postData.content} label="Content *" />
        </div>

        <div class="space-y-2">

            <Textarea 
                id="conclusion" label="Conclusion"
                bind:value={postData.conclusion}
            ></Textarea>

        </div>


        <div class="flex gap-4 pt-4">
            <button
                type="submit"
                disabled={status.loading}
                class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {#if status.loading}
                    <span class="flex items-center">
                        <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Enviando...
                    </span>
                {:else}
                    Editar Post
                {/if}
            </button>

            <button
                type="button"
                onclick={() => {
                    resetPostData();
                    status.error = false;
                    status.success = false;
                }}
                class="px-6 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
                Limpiar
            </button>
        </div>
    </form>

</main>