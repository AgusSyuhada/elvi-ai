import { Router, Request, Response } from 'express';
import { supabase } from '../config/supabase';
import { generateEmbedding } from '../services/gemini';

const router = Router();

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { content, title, source } = req.body;

    if (!content) {
      res.status(400).json({ error: 'Content is required' });
      return;
    }

    // Generate embedding from content
    const embedding = await generateEmbedding(content);

    // Insert into Supabase
    const { data, error } = await supabase
      .from('educational_documents')
      .insert([
        {
          content,
          metadata: {
            title: title || 'Untitled',
            source: source || 'Unknown',
          },
          embedding,
        }
      ])
      .select();

    if (error) {
      throw error;
    }

    res.status(201).json({ message: 'Document ingested successfully', data });
  } catch (error: any) {
    console.error('Ingest error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

export default router;
