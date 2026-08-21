import dotenv from 'dotenv';
import { IWebSearchService, WebSearchResult } from '../../core/interfaces/web-search.interface';

dotenv.config();

const LANGSEARCH_API_KEY = process.env.LONGSEARCH_API_KEY;

export class WebSearchService implements IWebSearchService {
  async search(query: string, maxResults: number = 10): Promise<WebSearchResult[]> {
    try {
      console.log(`[WebSearch] Searching LangSearch for: "${query}"`);

      if (!LANGSEARCH_API_KEY) {
        console.warn('[WebSearch] LONGSEARCH_API_KEY is not set in .env. Skipping web search.');
        return [];
      }

      const response = await fetch('https://api.langsearch.com/v1/web-search', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${LANGSEARCH_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: query,
          freshness: 'noLimit',
          summary: true,
          count: Math.min(maxResults, 10),
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`LangSearch API responded with status ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      const webPages = data.data?.webPages?.value || [];

      const results: WebSearchResult[] = [];

      for (const item of webPages) {
        results.push({
          title: item.name || '',
          snippet: item.summary || item.snippet || '',
          url: item.url || '',
        });
      }

      console.log(`[WebSearch] LangSearch returned ${results.length} results.`);
      return results;
    } catch (error) {
      console.error('[WebSearch] Error during LangSearch:', error);
      return [];
    }
  }
}
