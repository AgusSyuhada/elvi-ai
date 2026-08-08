import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { supabase } from '../config/supabase';
import { generateEmbedding } from '../services/gemini';
import { parseDocument } from '../services/document-parser';
import { requireAdmin } from '../middleware/auth';

const router = Router();
router.use(requireAdmin);

// Configure multer for file upload
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt', '.csv', '.md'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_EXTENSIONS.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Format file tidak didukung: ${ext}. Format yang didukung: ${ALLOWED_EXTENSIONS.join(', ')}`));
    }
  }
});

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * POST /api/upload-document
 * Upload a document file, parse it, embed chunks, and store in Supabase
 */
router.post('/', upload.single('file'), async (req: Request, res: Response): Promise<void> => {
  const uploadedFile = req.file;

  if (!uploadedFile) {
    res.status(400).json({ error: 'File is required' });
    return;
  }

  try {
    console.log(`Processing uploaded file: ${uploadedFile.originalname} (${(uploadedFile.size / 1024).toFixed(1)} KB)`);

    // 1. Parse the document
    const parsed = await parseDocument(uploadedFile.path, uploadedFile.originalname);

    if (parsed.chunks.length === 0) {
      res.status(400).json({ error: 'File tidak mengandung teks yang dapat diekstrak' });
      return;
    }

    console.log(`Parsed ${parsed.chunks.length} chunks from ${uploadedFile.originalname}`);

    // 2. Upload original file to Supabase Storage for archive
    let storagePath = '';
    try {
      const fileBuffer = fs.readFileSync(uploadedFile.path);
      const storageFileName = `${Date.now()}-${uploadedFile.originalname}`;
      
      const { data: storageData, error: storageError } = await supabase.storage
        .from('documents')
        .upload(storageFileName, fileBuffer, {
          contentType: uploadedFile.mimetype,
          upsert: false
        });

      if (storageError) {
        console.warn('Warning: Failed to upload to Supabase Storage:', storageError.message);
        console.warn('Continuing with embedding process...');
      } else {
        storagePath = storageData?.path || '';
        console.log(`File archived to Supabase Storage: ${storagePath}`);
      }
    } catch (storageErr: any) {
      console.warn('Warning: Supabase Storage upload failed:', storageErr.message);
      console.warn('Continuing with embedding process...');
    }

    // 3. Delete existing documents from same file name to avoid duplicates
    const { error: deleteError } = await supabase
      .from('educational_documents')
      .delete()
      .contains('metadata', { source: `upload:${uploadedFile.originalname}` });

    if (deleteError) {
      console.error('Error deleting old records:', deleteError);
    }

    // 4. Process each chunk: generate embedding and insert
    let insertedChunks = 0;

    for (let i = 0; i < parsed.chunks.length; i++) {
      const chunk = parsed.chunks[i];

      // Rate limiting delay to avoid 429 errors
      if (i > 0) {
        await sleep(1500);
      }

      try {
        const embedding = await generateEmbedding(chunk);

        const { error: insertError } = await supabase
          .from('educational_documents')
          .insert({
            content: chunk,
            metadata: {
              title: parsed.title,
              source: `upload:${uploadedFile.originalname}`,
              file_type: path.extname(uploadedFile.originalname).toLowerCase(),
              storage_path: storagePath,
              chunk_index: i,
              total_chunks: parsed.chunks.length,
              uploaded_at: new Date().toISOString()
            },
            embedding
          });

        if (insertError) {
          console.error(`Error inserting chunk ${i}:`, insertError);
          throw insertError;
        }

        insertedChunks++;
        console.log(`Embedded chunk ${i + 1}/${parsed.chunks.length}`);
      } catch (embedError: any) {
        console.error(`Failed to embed chunk ${i}:`, embedError.message);
        // If rate limited, wait longer and retry once
        if (embedError.message?.includes('429') || embedError.message?.includes('RESOURCE_EXHAUSTED')) {
          console.log('Rate limited, waiting 30 seconds before retry...');
          await sleep(30000);
          try {
            const embedding = await generateEmbedding(chunk);
            const { error: retryError } = await supabase
              .from('educational_documents')
              .insert({
                content: chunk,
                metadata: {
                  title: parsed.title,
                  source: `upload:${uploadedFile.originalname}`,
                  file_type: path.extname(uploadedFile.originalname).toLowerCase(),
                  storage_path: storagePath,
                  chunk_index: i,
                  total_chunks: parsed.chunks.length,
                  uploaded_at: new Date().toISOString()
                },
                embedding
              });
            if (!retryError) insertedChunks++;
          } catch (retryErr) {
            console.error(`Retry also failed for chunk ${i}`);
          }
        }
      }
    }

    // 5. Clean up local temp file
    try {
      fs.unlinkSync(uploadedFile.path);
    } catch (cleanupErr) {
      console.warn('Warning: Could not delete temp file:', uploadedFile.path);
    }

    res.status(201).json({
      message: 'Dokumen berhasil diproses dan disimpan',
      details: {
        filename: uploadedFile.originalname,
        file_size: uploadedFile.size,
        total_chunks: parsed.chunks.length,
        chunks_embedded: insertedChunks,
        storage_path: storagePath || null,
        content_preview: parsed.content.substring(0, 200) + '...'
      }
    });

  } catch (error: any) {
    // Clean up temp file on error
    try {
      if (uploadedFile.path && fs.existsSync(uploadedFile.path)) {
        fs.unlinkSync(uploadedFile.path);
      }
    } catch (cleanupErr) { /* ignore */ }

    console.error('Upload processing error:', error);
    res.status(500).json({
      error: 'Gagal memproses dokumen',
      details: error.message
    });
  }
});

/**
 * GET /api/upload-document/list
 * List all uploaded documents (grouped by filename)
 */
router.get('/list', async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, error } = await supabase
      .from('educational_documents')
      .select('metadata')
      .like('metadata->>source', 'upload:%');

    if (error) throw error;

    // Group by filename
    const fileMap = new Map<string, { filename: string; file_type: string; chunks: number; uploaded_at: string; storage_path: string }>();

    for (const doc of (data || [])) {
      const meta = doc.metadata as any;
      const filename = meta?.title || 'Unknown';
      if (fileMap.has(filename)) {
        fileMap.get(filename)!.chunks++;
      } else {
        fileMap.set(filename, {
          filename,
          file_type: meta?.file_type || '',
          chunks: 1,
          uploaded_at: meta?.uploaded_at || '',
          storage_path: meta?.storage_path || ''
        });
      }
    }

    res.json({
      documents: Array.from(fileMap.values())
    });
  } catch (error: any) {
    console.error('List documents error:', error);
    res.status(500).json({ error: 'Gagal mengambil daftar dokumen', details: error.message });
  }
});

/**
 * DELETE /api/upload-document/:filename
 * Delete all chunks for a specific uploaded document
 */
router.delete('/:filename', async (req: Request, res: Response): Promise<void> => {
  try {
    const filename = decodeURIComponent(req.params.filename as string);

    const { error } = await supabase
      .from('educational_documents')
      .delete()
      .contains('metadata', { source: `upload:${filename}` });

    if (error) throw error;

    res.json({ message: `Dokumen "${filename}" berhasil dihapus dari database` });
  } catch (error: any) {
    console.error('Delete document error:', error);
    res.status(500).json({ error: 'Gagal menghapus dokumen', details: error.message });
  }
});

export default router;
