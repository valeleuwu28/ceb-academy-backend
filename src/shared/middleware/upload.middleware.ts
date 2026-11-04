import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_ROOT = path.resolve(__dirname, "../../../uploads");

const ALLOWED_FOLDERS = ["images", "videos", "pdfs", "audios"] as const;
type UploadFolder = (typeof ALLOWED_FOLDERS)[number];

function getFolderForMime(mime: string): UploadFolder {
  if (mime.startsWith("image/")) return "images";
  if (mime.startsWith("video/")) return "videos";
  if (mime.startsWith("audio/")) return "audios";
  if (mime === "application/pdf") return "pdfs";
  return "images";
}

// Nos aseguramos de que existan las carpetas
for (const folder of ALLOWED_FOLDERS) {
  const full = path.join(UPLOADS_ROOT, folder);
  if (!fs.existsSync(full)) {
    fs.mkdirSync(full, { recursive: true });
  }
}

const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    const folder = getFolderForMime(file.mimetype);
    cb(null, path.join(UPLOADS_ROOT, folder));
  },
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${unique}${ext}`);
  },
});

const ALLOWED_MIME_TYPES = [
  // Imágenes
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  // Videos
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime",
  // Audio
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/ogg",
  "audio/webm",
  // PDF
  "application/pdf",
];

export const upload = multer({
  storage,
  limits: {
    fileSize: 200 * 1024 * 1024, // 200 MB máximo
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Tipo de archivo no permitido: ${file.mimetype}`));
    }
  },
});

export { UPLOADS_ROOT };
