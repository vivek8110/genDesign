import { useState, useEffect, useCallback } from 'react';
import { callApi } from '@/lib/callApi';
import { GeneratedImage } from '@/lib/db/schema';

interface GeneratedImageWithUrl extends GeneratedImage {
    publicUrl: string;
}

export function useGeneratedImages(chatId?: string) {
    const [images, setImages] = useState<GeneratedImageWithUrl[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchImages = async () => {
        try {
            setLoading(true);
            setError(null);
            
            const queryParams = chatId ? `?chatId=${chatId}` : '';
            const response = await callApi<GeneratedImageWithUrl[]>(`api/generated-images${queryParams}`, {
                method: 'GET',
            });
            console.log("🚀 ~ fetchImages ~ response:", response)
            
            if (response.error) {
                setError(response.error);
            } else {
                setImages(response.data || []);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch images');
        } finally {
            setLoading(false);
        }
    };

    const addImage = useCallback((newImage: GeneratedImageWithUrl) => {
        setImages(prevImages => [newImage, ...prevImages]);
    }, []);

    const refreshImages = useCallback(() => {
        fetchImages();
    }, [chatId]);

    useEffect(() => {
        fetchImages();
    }, [chatId]);

    return {
        images,
        loading,
        error,
        refetch: fetchImages,
        addImage,
        refreshImages
    };
}
