export interface WebSearchResult {
  title: string;
  snippet: string;
  url: string;
}

export interface IWebSearchService {
  search(query: string, maxResults?: number): Promise<WebSearchResult[]>;
}
