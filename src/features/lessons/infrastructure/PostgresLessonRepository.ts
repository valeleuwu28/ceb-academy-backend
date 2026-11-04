import type { LessonRepository } from "@core/ports/LessonRepository.js";
import type {
  LessonWithContext,
  LessonContentBlock,
  LessonContentType,
} from "@core/domain/entities/Lesson.js";
import { query } from "@shared/config/db.js";

interface LessonRow {
  id: number;
  module_id: number;
  title: string;
  description: string | null;
  order_number: number;
  estimated_minutes: number | null;
  module_title: string;
  module_order_number: number;
}

interface ContentBlockRow {
  id: number;
  lesson_id: number;
  block_type: string;
  order_number: number;
  is_required: boolean;
}

interface TextBlockRow {
  content_block_id: number;
  title: string | null;
  body: string;
  locale: string;
}

interface MediaBlockRow {
  content_block_id: number;
  media_type: string;
  title: string | null;
  description: string | null;
  file_url: string;
  thumbnail_url: string | null;
}

interface InteractiveBlockRow {
  content_block_id: number;
  interactive_type: string;
  title: string | null;
}

interface InteractiveItemRow {
  interactive_block_id: number;
  front_text: string | null;
  back_text: string | null;
  tab_title: string | null;
  tab_content: string | null;
  order_number: number;
}

export class PostgresLessonRepository implements LessonRepository {
  async findById(id: number): Promise<LessonWithContext | null> {
    // 1. Lección + módulo
    const [lesson] = await query<LessonRow>(
      `SELECT 
        l.id, l.module_id, l.title, l.description,
        l.order_number, l.estimated_minutes,
        m.title AS module_title,
        m.order_number AS module_order_number
       FROM lessons l
       JOIN modules m ON m.id = l.module_id
       WHERE l.id = $1 AND l.deleted_at IS NULL`,
      [id],
    );
    if (!lesson) return null;

    // 2. Hermanas de módulo (para navegación prev/next)
    const siblings = await query<{ id: number; order_number: number }>(
      `SELECT id, order_number
       FROM lessons
       WHERE module_id = $1 AND deleted_at IS NULL
       ORDER BY order_number ASC`,
      [lesson.module_id],
    );

    const idx = siblings.findIndex((s) => Number(s.id) === Number(lesson.id));
    const previousLessonId = idx > 0 ? Number(siblings[idx - 1].id) : null;
    const nextLessonId =
      idx >= 0 && idx < siblings.length - 1
        ? Number(siblings[idx + 1].id)
        : null;

    // 3. Bloques de contenido
    const blocks = await query<ContentBlockRow>(
      `SELECT id, lesson_id, block_type, order_number, is_required
       FROM content_blocks
       WHERE lesson_id = $1
       ORDER BY order_number ASC`,
      [id],
    );

    // 4. Hidratar cada bloque según su tipo
    const contents: LessonContentBlock[] = [];

    for (const block of blocks) {
      const blockId = Number(block.id);
      const blockType = block.block_type as LessonContentType;

      let data: unknown = null;

      if (blockType === "TEXT") {
        const [text] = await query<TextBlockRow>(
          `SELECT content_block_id, title, body, locale
           FROM text_blocks WHERE content_block_id = $1`,
          [blockId],
        );
        if (text) {
          data = {
            id: Number(text.content_block_id),
            type: "TEXT",
            title: text.title,
            body: text.body,
            locale: text.locale,
          };
        }
      } else if (
        blockType === "IMAGE" ||
        blockType === "VIDEO" ||
        blockType === "AUDIO" ||
        blockType === "PDF"
      ) {
        const [media] = await query<MediaBlockRow>(
          `SELECT content_block_id, media_type, title, description, file_url, thumbnail_url
           FROM media_blocks WHERE content_block_id = $1`,
          [blockId],
        );
        if (media) {
          data = {
            id: Number(media.content_block_id),
            type: media.media_type,
            title: media.title,
            description: media.description,
            url: media.file_url,
            thumbnailUrl: media.thumbnail_url,
          };
        }
      } else if (blockType === "FLASHCARD" || blockType === "TABS") {
        const [interactive] = await query<InteractiveBlockRow>(
          `SELECT content_block_id, interactive_type, title
           FROM interactive_blocks WHERE content_block_id = $1`,
          [blockId],
        );
        if (interactive) {
          const items = await query<InteractiveItemRow>(
            `SELECT interactive_block_id, front_text, back_text, tab_title, tab_content, order_number
             FROM interactive_items
             WHERE interactive_block_id = (
               SELECT id FROM interactive_blocks WHERE content_block_id = $1
             )
             ORDER BY order_number ASC`,
            [blockId],
          );

          if (interactive.interactive_type === "FLASHCARD") {
            data = {
              id: blockId,
              type: "FLASHCARD",
              title: interactive.title,
              cards: items.map((i) => ({
                front: i.front_text ?? "",
                back: i.back_text ?? "",
              })),
            };
          } else if (interactive.interactive_type === "TABS") {
            data = {
              id: blockId,
              type: "TABS",
              title: interactive.title,
              tabs: items.map((i) => ({
                title: i.tab_title ?? "",
                content: i.tab_content ?? "",
              })),
            };
          }
        }
      }

      if (data) {
        contents.push({
          id: blockId,
          type: blockType,
          order: block.order_number,
          isRequired: block.is_required,
          data,
        });
      }
    }

    return {
      id: Number(lesson.id),
      moduleId: Number(lesson.module_id),
      title: lesson.title,
      description: lesson.description,
      orderNumber: lesson.order_number,
      estimatedMinutes: lesson.estimated_minutes,
      contents,
      previousLessonId,
      nextLessonId,
      moduleTitle: lesson.module_title,
      moduleOrderNumber: lesson.module_order_number,
      totalLessonsInModule: siblings.length,
    };
  }
}
