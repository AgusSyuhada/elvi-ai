import { Router, Request, Response } from 'express';
import { supabase } from '../config/supabase';
import { generateEmbedding } from '../services/gemini';
import { scrapeAndChunk } from '../services/scraper';
import { crawlWebsite } from '../services/crawler';
import { requireAdmin } from '../middleware/auth';

const router = Router();
router.use(requireAdmin);

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

router.post('/', async (req: Request, res: Response): Promise<any> => {
  try {
    const { urls, baseUrl } = req.body;

    let targetUrls: string[] = [];

    if (baseUrl) {
      console.log(`Starting crawl process for ${baseUrl}...`);
      targetUrls = await crawlWebsite(baseUrl, 150); // limit to 150 pages max
    } else if (urls && Array.isArray(urls)) {
      targetUrls = urls;
    } else {
      return res.status(400).json({ error: 'Please provide either baseUrl or an array of urls' });
    }

    if (targetUrls.length === 0) {
      return res.status(400).json({ error: 'No URLs found to sync' });
    }

    const results = [];

    for (const url of targetUrls) {
      try {
        console.log(`Scraping ${url}...`);
        
        // 1. Scrape and Chunk
        const scrapedData = await scrapeAndChunk(url);

        if (scrapedData.chunks.length === 0) {
          results.push({ url, status: 'skipped', reason: 'No content found' });
          continue;
        }

        // 2. Delete existing data for this URL to avoid duplicates
        const { error: deleteError } = await supabase
          .from('educational_documents')
          .delete()
          .contains('metadata', { source: url });
          
        if (deleteError) {
          console.error(`Error deleting old records for ${url}:`, deleteError);
        }

        let insertedChunks = 0;

        // 3. Process each chunk
        for (let i = 0; i < scrapedData.chunks.length; i++) {
          const chunk = scrapedData.chunks[i];
          
          // Rate limiting delay (1.5 seconds per chunk) to avoid 429 quota errors
          await sleep(1500);

          // Generate embedding for chunk
          const embedding = await generateEmbedding(chunk);

          // Insert into database
          const { error: insertError } = await supabase
            .from('educational_documents')
            .insert({
              content: chunk,
              metadata: {
                title: scrapedData.title,
                source: url,
                chunk_index: i,
                total_chunks: scrapedData.chunks.length
              },
              embedding: embedding,
            });

          if (insertError) {
            console.error('Error inserting chunk:', insertError);
            throw insertError;
          }
          insertedChunks++;
        }

        // Additional delay between different pages
        await sleep(2000);

        results.push({ 
          url, 
          status: 'success', 
          title: scrapedData.title, 
          chunks_processed: insertedChunks 
        });
        
      } catch (err: any) {
        console.error(`Error processing ${url}:`, err);
        results.push({ url, status: 'error', error: err.message });
      }
    }

    return res.status(200).json({ 
      message: 'Synchronization complete', 
      details: results 
    });
    
  } catch (error: any) {
    console.error('Sync error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
});

export default router;
