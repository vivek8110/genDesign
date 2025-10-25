import { createCustomProvider } from 'ai';

// Flux API configuration
const FLUX_API_BASE_URL = 'https://api.flux.ai/v1';
const FLUX_API_KEY = process.env.FLUX_API_KEY;

export const flux = createCustomProvider({
  async generateImage({ model, prompt, ...options }) {
    if (!FLUX_API_KEY) {
      throw new Error('FLUX_API_KEY is not configured');
    }

    const response = await fetch(`${FLUX_API_BASE_URL}/images/generations`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLUX_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model,
        prompt: prompt,
        ...options,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Flux API error: ${error}`);
    }

    const data = await response.json();
    
    return {
      image: {
        base64: data.data[0].b64_json,
        mimeType: 'image/png',
      },
    };
  },
});

// Flux image model factory
export const fluxImageModel = (modelId: string) => ({
  provider: flux,
  modelId,
  maxImagesPerCall: 1,
  specificationVersion: 'v2' as const,
  async doGenerate({ prompt, ...options }) {
    return flux.generateImage({
      model: modelId,
      prompt,
      ...options,
    });
  },
});
