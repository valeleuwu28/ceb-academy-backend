import type { Request, Response } from "express";
import path from "path";
import { asyncHandler } from "@shared/utils/asyncHandler.js";
import { UPLOADS_ROOT } from "@shared/middleware/upload.middleware.js";
import { DomainError } from "@core/domain/errors/DomainError.js";

export const uploadController = {
  single: asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
      throw new DomainError("No se recibió archivo", 400, "NO_FILE");
    }

    // Determinar la carpeta (images/videos/audios/pdfs) según el mime
    const relative = path
      .relative(UPLOADS_ROOT, req.file.path)
      .replace(/\\/g, "/");
    const publicUrl = `/uploads/${relative}`;

    res.json({
      url: publicUrl,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size,
    });
  }),
};
