import * as cheerio from 'cheerio';
import { IScraperService } from '../../core/interfaces/scraper-service.interface';
import { ParsedDocument } from '../../core/types/document';

export class WebScraperService implements IScraperService {
  async scrapeAndChunk(url: string, maxChunkLength: number = 1000): Promise<ParsedDocument> {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
    }
    const html = await response.text();
    const $ = cheerio.load(html);

    let mediaDescriptions = '\n\n=== MEDIA DI HALAMAN INI ===\n';
    let mediaFound = false;

    $('img').each((_, el) => {
      const src = $(el).attr('src');
      const alt = $(el).attr('alt') || 'Gambar tanpa deskripsi';
      if (src) {
        const absUrl = src.startsWith('http') ? src : new URL(src, url).toString();
        mediaDescriptions += `[Gambar: ${alt}] -> URL: ${absUrl}\n`;
        mediaFound = true;
      }
    });

    const tableText = this.extractTablesAsText($);

    $('script, style, noscript, iframe, svg, nav, footer, header').remove();
    $('table').remove();

    const title = $('title').text().trim() || url;
    
    let mainContent = $('main').text();
    if (!mainContent) mainContent = $('article').text();
    if (!mainContent) mainContent = $('body').text();

    let cleanText = mainContent
      .replace(/\s+/g, ' ')
      .replace(/\n+/g, '\n')
      .trim();

    if (tableText) cleanText += tableText;
    if (mediaFound) cleanText += mediaDescriptions;

    if (!cleanText) {
      return { title, content: '', chunks: [] };
    }

    const chunks = this.chunkText(cleanText, maxChunkLength);

    return {
      title,
      content: cleanText,
      chunks
    };
  }

  async crawlWebsite(baseUrl: string, maxPages: number = 200): Promise<string[]> {
    const visited = new Set<string>();
    const toVisit: string[] = [baseUrl];
    const internalUrls: string[] = [];
    
    const baseHostname = new URL(baseUrl).hostname;

    console.log(`Starting crawl at: ${baseUrl}`);

    while (toVisit.length > 0 && internalUrls.length < maxPages) {
      const currentUrl = toVisit.shift();
      if (!currentUrl) continue;
      if (visited.has(currentUrl)) continue;

      visited.add(currentUrl);

      try {
        const response = await fetch(currentUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
          }
        });
        if (!response.ok) continue;
        
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('text/html')) continue;

        const html = await response.text();
        const $ = cheerio.load(html);
        
        internalUrls.push(currentUrl);
        console.log(`Crawled: ${currentUrl} (Found so far: ${internalUrls.length})`);

        $('a').each((_, element) => {
          const href = $(element).attr('href');
          if (!href) return;

          if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('javascript:') || href.startsWith('tel:')) return;

          const lowerHref = href.toLowerCase();
          if (lowerHref.match(/\.(jpg|jpeg|png|gif|webp|svg|mp4|webm|mp3|wav|pdf|zip|rar|doc|docx|xls|xlsx|apk|exe|tar|gz|sql)$/)) return;

          if (href.includes('%22') || href.includes('//%22')) return;

          try {
            const resolvedUrl = new URL(href, currentUrl);
            if (resolvedUrl.hostname === baseHostname) {
              resolvedUrl.hash = '';
              const normalizedUrl = resolvedUrl.toString();

              if (!visited.has(normalizedUrl) && !toVisit.includes(normalizedUrl)) {
                toVisit.push(normalizedUrl);
              }
            }
          } catch (err) {}
        });
      } catch (err) {
        console.error(`Failed to crawl ${currentUrl}:`, err);
      }
    }

    console.log(`Crawl finished. Total pages found: ${internalUrls.length}`);
    return internalUrls;
  }

  private extractTablesAsText($: cheerio.CheerioAPI): string {
    let tableText = '';

    $('table').each((tableIndex, table) => {
      const rows: string[][] = [];

      $(table).find('tr').each((_, tr) => {
        const cells: string[] = [];
        $(tr).find('th, td').each((_, cell) => {
          const cellText = $(cell).text().replace(/\s+/g, ' ').trim();
          cells.push(cellText);
        });
        if (cells.length > 0 && cells.some(c => c.length > 0)) {
          rows.push(cells);
        }
      });

      if (rows.length < 2) return;

      const headers = rows[0];
      const dataRows = rows.slice(1);

      if (headers.length < 2 || dataRows.length < 1) return;

      tableText += '\n\n=== DATA TABEL ===\n';

      for (const row of dataRows) {
        const parts: string[] = [];
        for (let i = 0; i < row.length && i < headers.length; i++) {
          const value = row[i];
          if (value && value !== '-' && value.length > 0) {
            const header = headers[i] || `Kolom${i + 1}`;
            parts.push(`${header}: ${value}`);
          }
        }
        if (parts.length > 0) {
          tableText += parts.join(', ') + '\n';
        }
      }

      tableText += '=== AKHIR DATA TABEL ===\n';
    });

    return tableText;
  }

  private chunkText(text: string, maxChunkLength: number): string[] {
    const chunks: string[] = [];
    const words = text.split(' ');
    let currentChunk = '';

    for (const word of words) {
      if (currentChunk.length + word.length + 1 <= maxChunkLength) {
        currentChunk += (currentChunk.length === 0 ? '' : ' ') + word;
      } else {
        if (currentChunk.length > 0) {
          chunks.push(currentChunk);
        }
        currentChunk = word;
      }
    }

    if (currentChunk.length > 0) {
      chunks.push(currentChunk);
    }

    return chunks;
  }
}
