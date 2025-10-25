type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH" | "HEAD";
import { toast } from "sonner";

interface ApiOptions {
    method?: HttpMethod;
    body?: any;
    headers?: Record<string, string>;
    isFormData?: boolean;
    isStreaming?: boolean;
    token?: string;
    signal?: AbortSignal;
    isPublicApi?: boolean;
}

export interface ApiResponse<T> {
    data: T | null;
    error: string | null;
    status: number;
    message?: string | null;
    reader?: ReadableStreamDefaultReader<Uint8Array>;
}

export const callApi = async <T>(
    endpoint: string,
    options: ApiOptions = {}
): Promise<ApiResponse<T>> => {

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    console.log("🚀 ~ callApi ~ backendUrl:", backendUrl)
    try {        
        const {
            method = "GET",
            body,
            headers = {},
            isFormData = false,
            isStreaming = false,
            signal,
            isPublicApi = false
        } = options;

        // Prepare request options
        const requestOptions: RequestInit = {
            method,
            ...(!isPublicApi && { credentials: 'include' }),
            headers: {
                ...(!isFormData && { "Content-Type": "application/json" }),
                ...headers
            },
            body: isFormData ? body : body ? JSON.stringify(body) : undefined,
            signal
        };
        
        const response = await fetch(
            `${backendUrl}/${endpoint}`,
            requestOptions
        );
        const status = response.status;

        // Handle unauthorized response
        if (status === 401) {
            const currentPath = encodeURIComponent(
                window.location.pathname + window.location.search
            );
            window.location.href = `/login?from=${currentPath}`;
            return {
                data: null,
                error: "Unauthorized",
                status: 401
            };
        }

        if (!response.ok) {
            const result = await response.json();
            return {
                data: result.data || null,
                error: result.error || result.message || "Unknown error occurred",
                message: result.message || "Unknown error occurred",
                status: response.status
            };
        }

        // Handle streaming response
        if (isStreaming) {
            const reader = response.body?.getReader();
            if (!reader) throw new Error("No reader available");

            return {
                data: null,
                error: null,
                status,
                reader
            };
        }

        // Handle regular response
        let data = null;
        if (response.headers.get("content-type")?.includes("application/zip")) {
            data = await response.blob();
        } else if (
            response.headers.get("content-type")?.includes("application/json")
        ) {
            data = (await response.json())?.data;
        } else if (response.headers.get("content-type")?.includes("text")) {
            data = await response.text();
        }

        return {
            data,
            error: null,
            status
        };
    } catch (error) {
        if (error instanceof Error && error.message.includes("401")) {
            const currentPath = encodeURIComponent(
                window.location.pathname + window.location.search
            );
            window.location.href = `/login?from=${currentPath}`;
            return {
                data: null,
                error: "Unauthorized",
                status: 401
            };
        }
        toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
        throw error;
    }
};