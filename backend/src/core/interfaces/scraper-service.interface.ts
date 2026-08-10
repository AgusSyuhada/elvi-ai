import { ParsedDocument } from '../types/document';

export interface IScraperService {
  scrapeAndChunk(url: string): Promise<ParsedDocument>;
  crawlWebsite(baseUrl: string, maxPages: number): Promise<string[]>;
}
