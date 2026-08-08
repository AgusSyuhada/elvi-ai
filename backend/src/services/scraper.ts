import * as cheerio from 'cheerio';

export interface ScrapedContent {
  title: string;
  source: string;
  chunks: string[];
}

/**
 * Extract structured text from HTML tables.
 * Converts each row into a labeled format using headers from the first row.
 */
function extractTablesAsText($: cheerio.CheerioAPI): string {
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

    if (rows.length < 2) return; // Skip tables with only header or empty

    // Use first row as headers
    const headers = rows[0];
    const dataRows = rows.slice(1);

    // Check if this looks like a real data table (at least 2 columns and 2 data rows)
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

export async function scrapeAndChunk(url: string, maxChunkLength: number = 1000): Promise<ScrapedContent> {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    }
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
  }
  const html = await response.text();

  // Load into cheerio
  const $ = cheerio.load(html);

  // Extract images and turn them into text before removing
  let mediaDescriptions = '\n\n=== MEDIA DI HALAMAN INI ===\n';
  let mediaFound = false;

  $('img').each((_, el) => {
    const src = $(el).attr('src');
    const alt = $(el).attr('alt') || 'Gambar tanpa deskripsi';
    if (src) {
      // Make absolute url if relative
      const absUrl = src.startsWith('http') ? src : new URL(src, url).toString();
      mediaDescriptions += `[Gambar: ${alt}] -> URL: ${absUrl}\n`;
      mediaFound = true;
    }
  });

  // Extract structured table data BEFORE removing elements
  const tableText = extractTablesAsText($);

  // Remove unwanted elements
  $('script, style, noscript, iframe, svg, nav, footer, header').remove();

  // Also remove tables after extracting their structured text to avoid duplication
  $('table').remove();

  // Extract title
  const title = $('title').text().trim() || url;

  // Extract text from the main body
  // Try to find main content areas first, if not just use body
  let mainContent = $('main').text();
  if (!mainContent) {
    mainContent = $('article').text();
  }
  if (!mainContent) {
    mainContent = $('body').text();
  }

  // Clean the text
  // Replace multiple newlines with single space/newline, remove extra spaces
  let cleanText = mainContent
    .replace(/\s+/g, ' ')
    .replace(/\n+/g, '\n')
    .trim();

  // Append structured table data
  if (tableText) {
    cleanText += tableText;
  }

  if (mediaFound) {
    cleanText += mediaDescriptions;
  }

  if (!cleanText) {
    return { title, source: url, chunks: [] };
  }

  // Chunking the text
  const chunks: string[] = [];
  // Split into words to avoid breaking in the middle of a word
  const words = cleanText.split(' ');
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

  return {
    title,
    source: url,
    chunks
  };
}
