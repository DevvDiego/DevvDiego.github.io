// basic functioning types

/* export type loadStatus = "success" | "failure" | "loading" */

// component types

export interface IconProps {
    name?: string,
    isDecorative?: boolean,
    fill?: string,
    stroke?: "currentColor" | string,
    width?: string,
    height?: string,
    children?: any
} 


export interface LabelProps {
    id?: string,
    class?: string
    children: any
}


export interface ModalProps {
    open: boolean,
    title: string,
    isDestructive?: string,
    children: any
}


export interface InputProps {
    value: string | number | Date,
    oninput?: any,
    type: "button" | "text" | "email" | "phone" | "date" |"password",
    id: string,
    label: string, 
    placeholder: string,
    isRequired?: boolean,
    isDisabled?: boolean
}


export interface SelectProps {
    value: string | number,
    id?: string,
    label?: string,
    isRequired?: boolean,
    isDisabled?: boolean,
    class?: string,
    children: any
}


export interface TextareaProps {
    value: string | null,
    id: string,
    label: string,
    rows?: number,
    isRequired?: boolean,
    isDisabled?: boolean
}


export interface BlogCardProps {
    slug: string,
    title: string,
    summary: string,
    date: string | Date
    read_time_estimation: number,
    class?: string
}





//specific types

export interface LoadParams {
    slug: string
}


export interface ApiResponse {
    success: boolean,
    message: string,
    data: any // use generics here
}

/* export interface LoginResponse extends ApiResponse {
    data: {
        token: string,
        expires_in: string
    }
} */



export interface FetchStatus {
    success: boolean,
    error: boolean,
    loading: boolean
}


export interface ClassProp {
    class?: string; 
}


export type ContentBlock =
    | { type: 'paragraph'; text: string }
    | { type: 'subtitle'; text: string }
    | { type: 'tip'; text: string }
    // | { type: 'code'; code: string; language?: string }
    // | { type: 'markdown'; content: string };

export interface Post {
    id: number;
    title: string;
    slug: string;
    author: string;
    summary: string | null;
    content: ContentBlock[];
    conclusion: string | null;
    tags: string[];
    date: string;
    technology: string[];
    read_time: number;
    created_at: string;
    updated_at: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    page: number | null;
    active: boolean;
}

export interface PaginatedResponse<T> {
    current_page: number;
    data: T[];
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: PaginationLink[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
}

export type ManyPosts = Post[]
