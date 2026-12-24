<script lang="ts">
    import BriefCard from "$lib/components/composed/BriefCard.svelte";
    import SkeletonBase from "$lib/components/base/SkeletonBase.svelte";
    import type { ManyPosts } from "$lib/types";
    import { api, ApiError } from "$lib/services/ApiService";
    import { config } from "$lib/config";


    function authConfig() {
        const token = sessionStorage.getItem("blog_jwt");
        if (!token) throw new ApiError(401, "Token faltante");

        return { headers: { Authorization: `Bearer ${token}` } };
    }



    async function loadPosts(): Promise<ManyPosts> {
        const res = await api.get<ManyPosts | { data: ManyPosts }>(`${config.API}/posts`, authConfig());
        const posts = Array.isArray(res.data) ? res.data : res.data?.data;
        if (!Array.isArray(posts)) {
            throw new ApiError(204, "La respuesta del API no incluyó un arreglo de posts");
        }

        return posts;
    }

    const postsPromise = loadPosts();
</script>

<svelte:head>
    <title>Admin panel</title>
</svelte:head>

<main class="container py-24 mx-auto p-4 max-w-7xl">

    <section class="w-11/12 md:w-3/4 max-w-4xl mx-auto py-16">
        <div class="my-16">
            <h1 class="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">Blog</h1>
            <p class="text-zinc-400 text-lg">Pensamientos sobre desarrollo, diseño y tecnología</p>
        </div>

        <div class="space-y-12 max-w-4xl">
            {#await postsPromise}
                <SkeletonBase class="w-full h-60" />
                <SkeletonBase class="w-full h-60" />
            {:then posts}
                <p class="text-sm text-zinc-400">Posts cargados: {posts.length}</p>
                {#each posts as post}
                    <BriefCard {...post} class="" />
                {/each}
            {:catch error}
                <div>
                    <h2 class="text-lg font-semibold text-red-400">Error loading posts</h2>
                    <p class="text-sm text-zinc-400">
                        {error instanceof ApiError ? `${error.status}: ${error.message}` : error}
                    </p>
                </div>
            {/await}
        </div>
    </section>

</main>