import { openai } from '@ai-sdk/openai';
import { anthropic } from '@ai-sdk/anthropic';
import { google } from '@ai-sdk/google';
import { mistral } from '@ai-sdk/mistral';
import { customProvider } from 'ai';
// import { fluxImageModel } from './providers/flux';

export type ProviderType = 'openai' | 'anthropic' | 'google' | 'mistral';
export type ImageProviderType = 'openai' | 'google' | 'flux';
export type VideoProviderType = 'openai' | 'runway' | 'stability';


export interface ModelConfig {
    id: string;
    provider: ProviderType;
    modelId: string;
    name: string;
    description: string;
    isVisible?: boolean;
    features?: {
        vision?: boolean;
        reasoning?: boolean;
        streaming?: boolean;
    };
}

export interface ImageModelConfig {
    id: string;
    provider: ImageProviderType;
    modelId: string;
    name: string;
    description: string;
    isVisible?: boolean;
    features?: {
        style?: string[];
        resolution?: string[];
        quality?: string[];
    };
}

export interface VideoModelConfig {
    id: string;
    provider: VideoProviderType;
    modelId: string;
    name: string;
    description: string;
    isVisible?: boolean;
    features?: {
        duration?: number[];
        aspectRatio?: string[];
        resolution?: string[];
        fps?: number[];
    };
}

// Configuration for different model types and their fallbacks
export const modelConfigs: Record<string, ModelConfig> = {
    // 'nano-banana': {
    //     id: 'nano-banana',
    //     provider: 'google',
    //     modelId: 'gemini-1.5-flash',
    //     name: 'Nano Banana',
    //     isVisible: true,
    //     description: 'Google\'s latest image generation model',
    //     features: { vision: true, streaming: true }
    // },
    'gpt-4o': {
        id: 'gpt-4o',
        provider: 'openai',
        modelId: 'gpt-4o-image-1',
        name: 'GPT Image-1',
        isVisible: true,
        description: 'OpenAI\'s latest image generation model',
        features: { reasoning: true, streaming: false }
    },
};

// Video model configurations
export const videoModelConfigs: Record<string, VideoModelConfig> = {
    'sora-1': {
        id: 'sora-1',
        provider: 'openai',
        modelId: 'sora-1',
        name: 'Sora',
        description: 'OpenAI\'s video generation model',
        isVisible: true,
        features: {
            duration: [5, 10, 15, 20],
            aspectRatio: ['16:9', '9:16', '1:1'],
            resolution: ['1080p', '720p'],
            fps: [24, 30]
        }
    },
    'runway-gen3': {
        id: 'runway-gen3',
        provider: 'runway',
        modelId: 'gen-3',
        name: 'Runway Gen-3',
        description: 'Runway\'s latest video generation model',
        isVisible: true,
        features: {
            duration: [4, 8, 16],
            aspectRatio: ['16:9', '9:16', '1:1'],
            resolution: ['1080p', '720p', '4K'],
            fps: [24, 30, 60]
        }
    },
    'stable-video': {
        id: 'stable-video',
        provider: 'stability',
        modelId: 'stable-video-diffusion',
        name: 'Stable Video Diffusion',
        description: 'Stability AI\'s video generation model',
        isVisible: true,
        features: {
            duration: [2, 4, 8],
            aspectRatio: ['16:9', '9:16', '1:1'],
            resolution: ['1080p', '720p'],
            fps: [24, 30]
        }
    }
};

// Image model configurations
export const imageModelConfigs: Record<string, ImageModelConfig> = {
    'dall-e-3': {
        id: 'dall-e-3',
        provider: 'openai',
        modelId: 'dall-e-3',
        name: 'DALL-E 3',
        description: 'OpenAI\'s most advanced image generation model',
        isVisible: true,
        features: {
            style: ['realistic', 'artistic', 'cartoon'],
            resolution: ['1024x1024', '1792x1024', '1024x1792'],
            quality: ['standard', 'hd']
        }
    },
    'dall-e-2': {
        id: 'dall-e-2',
        provider: 'openai',
        modelId: 'dall-e-2',
        name: 'DALL-E 2',
        description: 'OpenAI\'s previous generation image model',
        isVisible: true,
        features: {
            style: ['realistic', 'artistic'],
            resolution: ['1024x1024', '512x512', '256x256'],
            quality: ['standard']
        }
    },
    'imagen-3': {
        id: 'imagen-3',
        provider: 'google',
        modelId: 'imagen-3',
        name: 'Imagen 3',
        description: 'Google\'s latest image generation model',
        isVisible: true,
        features: {
            style: ['realistic', 'artistic', 'photographic'],
            resolution: ['1024x1024', '1536x1536'],
            quality: ['standard', 'hd']
        }
    },
    'flux-dev': {
        id: 'flux-dev',
        provider: 'flux',
        modelId: 'flux-dev',
        name: 'Flux Dev',
        description: 'Black Forest Labs\' open-source image model',
        isVisible: true,
        features: {
            style: ['realistic', 'artistic', 'anime', 'photographic'],
            resolution: ['1024x1024', '1536x1536', '2048x2048'],
            quality: ['standard', 'hd']
        }
    },
    'flux-pro': {
        id: 'flux-pro',
        provider: 'flux',
        modelId: 'flux-pro',
        name: 'Flux Pro',
        description: 'Black Forest Labs\' professional image model',
        isVisible: true,
        features: {
            style: ['realistic', 'artistic', 'anime', 'photographic'],
            resolution: ['1024x1024', '1536x1536', '2048x2048'],
            quality: ['standard', 'hd', 'ultra']
        }
    }
};

// export const chatModels: Array<ModelConfig> = Object.values(modelConfigs)?.filter(m => m.isVisible)
export const chatModels: Array<ImageModelConfig> = Object.values(imageModelConfigs)?.filter(m => m.isVisible)
export const videoModels: Array<VideoModelConfig> = Object.values(videoModelConfigs)?.filter(m => m.isVisible)

export const providerDisplayNames: Record<string, string> = {
    openai: 'OpenAI',
    anthropic: 'Anthropic',
    google: 'Google',
    mistral: 'Mistral',
};

export const imageProviderDisplayNames: Record<string, string> = {
    openai: 'OpenAI',
    google: 'Google',
    flux: 'Flux',
};

export const videoProviderDisplayNames: Record<string, string> = {
    openai: 'OpenAI',
    runway: 'Runway',
    stability: 'Stability AI',
};

export const DEFAULT_CHAT_MODEL: string = 'gpt-4o-mini';
export const DEFAULT_IMAGE_MODEL: string = 'dall-e-3';
export const DEFAULT_VIDEO_MODEL: string = 'sora-1';

export const myProvider = customProvider({
    languageModels: {
        'gpt-4o': openai.languageModel('gpt-4o-mini'),
        'gpt-4o-mini': openai.languageModel('gpt-4o-mini'),
        
    },
    imageModels: {
        // OpenAI models
        'dall-e-3': openai.imageModel('dall-e-3'),
        'dall-e-2': openai.imageModel('dall-e-2'),
        'gpt-image-1': openai.imageModel('gpt-image-1'),
        
        // Google models
        'imagen-3': google.imageModel('imagen-3'),
        
        // // Flux models
        // 'flux-dev': fluxImageModel('flux-dev'),
        // 'flux-pro': fluxImageModel('flux-pro'),
    }
});

// Helper function to get image model
export const getImageModel = (modelId: string) => {
    return myProvider.imageModel(modelId);
};

// Helper function to get video model configuration
export const getVideoModelConfig = (modelId: string): VideoModelConfig | undefined => {
    return videoModelConfigs[modelId];
};