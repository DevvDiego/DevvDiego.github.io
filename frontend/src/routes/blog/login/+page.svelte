<script lang="ts">
    import type { FetchStatus } from "$lib/types";

    import Input from "$lib/components/composed/form/Input.svelte";
    import Status from "$lib/components/base/Status.svelte";
    import { config } from "$lib/config";
    import { api, ApiError } from "$lib/services/ApiService";

    interface LoginPayload {
        email: string;
        password: string;
    }

    interface TokenPayload {
        access_token: string;
        expires_at: number | null;
        token_type: string;
    }

    interface LoginResponse {
        status: "success" | "error";
        message?: string;
        token?: TokenPayload;
        user?: {
            id: number;
            name: string;
            email: string;
            created_at: number;
        };
    }

    const TOKEN_KEY = "blog_jwt";

    let loginData = $state<LoginPayload>({
        email: "",
        password: ""
    });

    let details = $state("");
    let status = $state<FetchStatus>({
        success: false,
        error: false,
        loading: false
    });

    function resetFormStatusDiv() {
        status.error = false;
        status.success = false;
    }

    function resetLoginData() {
        loginData.password = "";
    }

    async function sendForm(event: SubmitEvent) {
        event.preventDefault();
        status.loading = true;
        resetFormStatusDiv();

        try {

            const res = (await api.post(
                `${config.API}/login`,
                loginData
            )) as unknown as LoginResponse;

            const tokenPayload = res.token;
            const accessToken = tokenPayload?.access_token;

            if (res.status === "error" || !accessToken) {
                sessionStorage.removeItem(TOKEN_KEY);
                status.error = true;
                details = res.message ?? "No se recibió el token de autenticación.";
                return;
            }

            sessionStorage.setItem(TOKEN_KEY, accessToken);
            if (tokenPayload?.expires_at) {
                sessionStorage.setItem("blog_jwt_exp", String(tokenPayload.expires_at));
            }

            status.success = true;
            details = res.message ?? "Sesión iniciada.";

        } catch (err) {

            sessionStorage.removeItem(TOKEN_KEY);
            status.error = true;

            if (err instanceof ApiError) {
                console.error("Login API error:", err.status, err.message);
                details = err.message;

            } else if (err instanceof Error) {
                console.error("Error enviando formulario:", err);
                details = err.message;

            } else {
                console.error("Unknown error captured during login:", err);
                details = "An error occurred";

            }

        } finally {
            resetLoginData();
            status.loading = false;

        }
    }
</script>

<main class="container py-24 mx-auto p-4 max-w-4xl">
    <form onsubmit={sendForm} class="space-y-6">
        <Status
            error={status.error}
            success={status.success}
            {details}
            onclick={resetFormStatusDiv}
        />

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-2">
                <Input
                    type="email"
                    id="email"
                    label="Email"
                    placeholder="Email"
                    bind:value={loginData.email}
                    isRequired={true}
                />
            </div>

            <div class="space-y-2">
                <Input
                    type="password"
                    id="password"
                    label="Password"
                    placeholder="Password"
                    bind:value={loginData.password}
                    isRequired={true}
                />
            </div>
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
                    Enviar
                {/if}
            </button>
        </div>
    </form>
</main>