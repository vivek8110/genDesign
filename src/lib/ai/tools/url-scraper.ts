import { tool } from 'ai';
import { z } from 'zod';
import FireCrawlApp from '@mendable/firecrawl-js';

export const webScrape = () => tool({
    description:
        'Conduct in-depth research on marketing topics, competitors, industry trends, or target audiences.',
    inputSchema: z.object({
        url: z.string().describe('The URL to scrape'),
    }),
    execute: async ({ url }: { url: string }) => {
        try {
            const app = new FireCrawlApp({
                apiKey: process.env.FIRECRAWL_API_KEY,
            });
            const scrapeResult = await app.scrape(url, {
                formats: ['markdown'],
            });

            console.log('Webscrape results:', scrapeResult.markdown);
            console.log('Webscrape URL:', url);

            return {
                url,
                title: scrapeResult.metadata?.title,
                description: scrapeResult.metadata?.description,
                summary: scrapeResult.markdown,
            };
        } catch (error) {
            console.error('Webscrape error:', error);

            return {
                error: 'Failed to complete webscrape',
                message: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    },
});