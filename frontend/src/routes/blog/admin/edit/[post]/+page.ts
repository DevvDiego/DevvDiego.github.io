import { error, isHttpError } from '@sveltejs/kit';
import { config } from '$lib/config';

import type { PageLoad } from './$types';
import type { Post } from '$lib/types';
import { api, ApiError } from '$lib/services/ApiService';

export const load: PageLoad = async ({ fetch, params }) => {
    try {

        const response = await api.get<Post>(
            `${config.API}/posts/${params.post}`,
            { fetch }
        );

        if (!response.data) {
            error(404, `Post "${params.post}" not found.`);
        }

        return {
            post: response.data,
            current_post_slug: params.post
        };

    } catch (err) {

        if (isHttpError(err)) {
            throw err;
        }

        if (err instanceof ApiError) {

            if (err.status === 404 || err.status === 401) {
                error(404, `Route: "${params.post}" was not found.`);
            }

            if (err.status === 0) {
                error(503, 'Unable to reach the API.');
            }

            error(err.status >= 400 ? err.status : 500, err.message);

        }

        error(500, 'An unexpected error occurred.');

    }
};