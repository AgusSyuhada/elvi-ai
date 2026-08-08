import { Router, Request, Response } from 'express';
import { supabase } from '../config/supabase';
import { generateEmbedding, generateChatResponse } from '../services/gemini';

const router = Router();

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { query, history, userProfile } = req.body;

    if (!query) {
      res.status(400).json({ error: 'Query is required' });
      return;
    }

    // 1. Generate embedding for the user's query
    const queryEmbedding = await generateEmbedding(query);

    // 2. Perform vector search in Supabase using the match_documents RPC
    // match_documents is a function created in the Supabase SQL editor
    const { data: documents, error } = await supabase.rpc('match_documents', {
      query_embedding: queryEmbedding,
      match_threshold: 0.1, // Sangat rendah agar nama/kata pendek tetap terambil
      match_count: 20 // Ambil hingga 20 paragraf teratas
    });

    if (error) {
      console.error('Supabase RPC error:', error);
      throw error;
    }

    // 3. Extract text content from the matched documents
    const contextDocuments = documents && documents.length > 0
      ? documents.map((doc: any) => doc.content)
      : [];

    // 4. Generate AI response based on the context and history
    const aiResponse = await generateChatResponse(query, contextDocuments, history || [], userProfile);

    // 5. Return the response back to the client
    res.json({
      response: aiResponse,
      sources: documents // Send sources for transparency
    });
  } catch (error: any) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

export default router;
