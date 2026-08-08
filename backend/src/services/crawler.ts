import * as cheerio from 'cheerio';

export async function crawlWebsite(baseUrl: string, maxPages: number = 200): Promise<string[]> {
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
      if (!response.ok) {
        continue; // Skip pages that return 404, 500, etc.
      }
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('text/html')) {
        continue; // Only process HTML pages
      }

      const html = await response.text();
      const $ = cheerio.load(html);
      
      internalUrls.push(currentUrl);
      console.log(`Crawled: ${currentUrl} (Found so far: ${internalUrls.length})`);

      // Extract all links
      $('a').each((_, element) => {
        const href = $(element).attr('href');
        if (!href) return;

        // Skip anchors, mailto, javascript, tel
        if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('javascript:') || href.startsWith('tel:')) {
          return;
        }

        // Skip media and binary extensions
        const lowerHref = href.toLowerCase();
        if (lowerHref.match(/\.(jpg|jpeg|png|gif|webp|svg|mp4|webm|mp3|wav|pdf|zip|rar|doc|docx|xls|xlsx|apk|exe|tar|gz|sql)$/)) {
          return;
        }

        // Skip malformed URLs
        if (href.includes('%22') || href.includes('//%22')) {
          return;
        }

        try {
          // Resolve URL based on the current URL
          const resolvedUrl = new URL(href, currentUrl);
          
          // Only follow links on the same domain
          if (resolvedUrl.hostname === baseHostname) {
            // Remove hash fragments to avoid duplicates of the same page
            resolvedUrl.hash = '';
            const normalizedUrl = resolvedUrl.toString();

            if (!visited.has(normalizedUrl) && !toVisit.includes(normalizedUrl)) {
              toVisit.push(normalizedUrl);
            }
          }
        } catch (err) {
          // Ignore invalid URLs
        }
      });
    } catch (err) {
      console.error(`Failed to crawl ${currentUrl}:`, err);
    }
  }

  console.log(`Crawl finished. Total pages found: ${internalUrls.length}`);
  return internalUrls;
}
