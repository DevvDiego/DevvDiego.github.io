export interface ApiResponse<T = unknown> {
    status: "success" | "error" | string;
    message?: string;
    data?: T;
}

export class ApiError extends Error {
    constructor(
        public readonly status: number,
        message: string,
        public readonly payload?: unknown
    ) {
        super(message);
        this.name = "ApiError";
    }
}

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface RequestOptions {
    headers?: HeadersInit;
    params?: Record<string, string | number | boolean | undefined>;
    body?: unknown;
    fetch?: typeof fetch;
}

class ApiService {
    private customFetch: typeof fetch = fetch;
    private defaultHeaders: Record<string, string> = {
        Accept: "application/json",
    };

    /** Inyecta el fetch de SvelteKit en load functions si hace falta */
    setFetch(fetchFn: typeof fetch) {
        this.customFetch = fetchFn;
    }

    async request<T = unknown>(
        method: HttpMethod,
        endpoint: string | URL,
        { headers, params, body, fetch: fetchOverride }: RequestOptions = {}
    ): Promise<ApiResponse<T>> {
        const url = this.buildUrl(endpoint, params);
        const fetcher = fetchOverride ?? this.customFetch;

        const isFormData = body instanceof FormData;
        const requestHeaders = new Headers({
            ...this.defaultHeaders,
            ...(isFormData ? {} : { "Content-Type": "application/json" }),
            ...headers,
        });

        let response: Response;
        try {
            response = await fetcher(url, {
                method,
                headers: requestHeaders,
                body: body === undefined
                    ? undefined
                    : isFormData
                        ? body
                        : JSON.stringify(body),
            });
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Connection failed";
            throw new ApiError(0, `Network error: ${msg}`);
        }

        const payload = await this.parseJsonSafe(response);

        if (!response.ok) {
            const message =
                (payload as ApiResponse)?.message ||
                response.statusText ||
                `HTTP error ${response.status}`;
            throw new ApiError(response.status, message, payload);
        }

        return (payload ?? { status: "success" }) as ApiResponse<T>;
    }

    get<T = unknown>(endpoint: string | URL, options?: Omit<RequestOptions, "body">) {
        return this.request<T>("GET", endpoint, options);
    }

    post<T = unknown>(endpoint: string | URL, body?: unknown, options?: Omit<RequestOptions, "body">) {
        return this.request<T>("POST", endpoint, { ...options, body });
    }

    put<T = unknown>(endpoint: string | URL, body?: unknown, options?: Omit<RequestOptions, "body">) {
        return this.request<T>("PUT", endpoint, { ...options, body });
    }

    patch<T = unknown>(endpoint: string | URL, body?: unknown, options?: Omit<RequestOptions, "body">) {
        return this.request<T>("PATCH", endpoint, { ...options, body });
    }

    delete<T = unknown>(endpoint: string | URL, options?: Omit<RequestOptions, "body">) {
        return this.request<T>("DELETE", endpoint, options);
    }

    private buildUrl(endpoint: string | URL, params?: RequestOptions["params"]): string {
        const url = new URL(endpoint.toString());
        if (!params) return url.toString();

        for (const [key, value] of Object.entries(params)) {
            if (value !== undefined) {
                url.searchParams.set(key, String(value));
            }
        }
        return url.toString();
    }

    private async parseJsonSafe(response: Response): Promise<unknown> {
        const text = await response.text();
        if (!text) return null;
        try {
            return JSON.parse(text);
        } catch {
            return { status: "error", message: "Invalid JSON response" };
        }
    }
}

export const api = new ApiService();