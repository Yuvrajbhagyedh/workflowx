import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { v4 as uuid } from 'uuid';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';

const ALLOWED_MIME_TYPES: Record<string, string[]> = {
  image: ['image/jpeg', 'image/png', 'image/webp'],
  document: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ],
};

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function storageFor(subfolder: string) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      const dir = path.join(process.cwd(), env.upload.dir, subfolder);
      ensureDir(dir);
      cb(null, dir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${uuid()}${ext}`);
    },
  });
}

function fileFilter(category: 'image' | 'document' | 'any') {
  return (_req: unknown, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    if (category === 'any') {
      cb(null, true);
      return;
    }
    const allowed = ALLOWED_MIME_TYPES[category];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new ApiError(400, `Invalid file type for ${category}: ${file.mimetype}`) as unknown as Error);
    }
  };
}

export function createUploader(subfolder: string, category: 'image' | 'document' | 'any') {
  return multer({
    storage: storageFor(subfolder),
    fileFilter: fileFilter(category),
    limits: { fileSize: env.upload.maxFileSizeMb * 1024 * 1024 },
  });
}

export const photoUpload = createUploader('photos', 'image');
export const documentUpload = createUploader('documents', 'document');
export const projectFileUpload = createUploader('project-files', 'any');
