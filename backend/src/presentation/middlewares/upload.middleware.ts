import multer from 'multer';
import os from 'os';
import path from 'path';

const uploadsDir = os.tmpdir();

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

export const uploadMiddleware = multer({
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
