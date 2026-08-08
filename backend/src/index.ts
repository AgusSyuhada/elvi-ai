import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import chatRouter from './routes/chat';
import ingestRouter from './routes/ingest';
import syncRouter from './routes/sync';
import uploadRouter from './routes/upload';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Elvi-ai Backend is running' });
});

app.use('/api/chat', chatRouter);
app.use('/api/ingest', ingestRouter);
app.use('/api/sync-website', syncRouter);
app.use('/api/upload-document', uploadRouter);

// Start server (only if not running on Vercel)
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

export default app;
