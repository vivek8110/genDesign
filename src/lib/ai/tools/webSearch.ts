import { generateText, tool } from "ai";
import { createPerplexity } from '@ai-sdk/perplexity';
import z from "zod";

export const perplexity = createPerplexity({
    apiKey: process.env.PERPLEXITY_API_KEY || '',
});
// Tool implementations
async function searchWeb(query: string): Promise<any> {
    const summary = await generateText({
        model: perplexity('sonar-pro'),
        providerOptions: {
            perplexity: {
                presence_penalty: 1.9,
            },
        },
        messages: [
            {
                role: 'system',
                content: 'You are a helpful search assistant. Provide accurate, current information based on web search results.'
            },
            {
                role: 'user',
                content: query
            }
        ],
    })

    console.log('Web search results:', summary.text);
    console.log('Web search query:', query);
    return {
        query,
        results: summary.text || 'No results found',
    };
}

export const webSearch = () => tool({
    description: 'Search the web for current information using Perplexity',
    inputSchema: z.object({
        query: z.string().describe('The search query'),
    }),
    execute: async ({ query }: { query: string }) => {
        return await searchWeb(query);
    },
})