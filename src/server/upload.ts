import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Ensure uploads dir exists
const UPLOAD_DIR = path.join(__dirname, '../../uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const uniqueName =
      Date.now() + '-' + Math.random().toString(36).slice(2) +
      path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

export const uploadMiddleware = multer({ storage });
