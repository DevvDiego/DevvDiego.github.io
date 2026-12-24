import { isRedirect, redirect } from '@sveltejs/kit';
import type { LayoutLoad } from './$types';
import { config } from '$lib/config';
import { api, ApiError } from '$lib/services/ApiService';

interface AuthUser {
    id: number;
    name: string;
    email: string;
}

const TOKEN_KEY = 'blog_jwt';

export const ssr = false; // sessionStorage solo existe en el navegador

function authConfig(token: string) {
    return {
        headers: { Authorization: `Bearer ${token}` }
    };
}

export const load: LayoutLoad = async ({ fetch }) => {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!token) {
        throw redirect(307, '/');
    }

    try {
        api.setFetch(fetch);
        const res = await api.post<AuthUser>(
            `${config.API}/user`,
            undefined,
            authConfig(token)
        );

        const user = res.data ?? (res as unknown as { user?: AuthUser }).user;
        if (!user) {
            throw new ApiError(401, 'Usuario no válido');
        }

        return {
            authenticated: true,
            user
        };
    
    } catch (err) {

        if (isRedirect(err)) {
            throw err;
        }

        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
            sessionStorage.removeItem(TOKEN_KEY);
            throw redirect(307, '/');
        }

        if (err instanceof Error) {
            console.error('Error verifying admin token:', err);
        }

        // Si hubo un error de red/500
        return {
            authenticated: false,
            user: null
        };
    }
};