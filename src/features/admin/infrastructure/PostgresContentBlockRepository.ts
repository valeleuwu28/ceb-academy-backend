import type {
  ContentBlockRepository,
  CreateBlockInput,
  UpdateTextBlockInput,
  UpdateMediaBlockInput,
  UpdateFlashcardsBlockInput,
  UpdateTabsBlockInput,
} from "@core/ports/ContentBlockRepository.js";
import type {
  ContentBlockDetail,
  BlockType,
} from "@core/domain/entities/ContentBlock.js";
import { query } from "@shared/config/db.js";
import { NotFoundError } from "@core/domain/errors/NotFoundError.js";

export class PostgresContentBlockRepository implements ContentBlockRepository {
  async findByLesson(lessonId: number): Promise<ContentBlockDetail[]> {
    const blocks = await query<{
      id: number;
      lesson_id: number;
      block_type: string;
      order_number: number;
      is_required: boolean;
    }>(
      `SELECT id, lesson_id, block_type, order_number, is_required
       FROM content_blocks
       WHERE lesson_id = $1
       ORDER BY order_number ASC`,
      [lessonId],
    );

    if (blocks.length === 0) return [];

    const result: ContentBlockDetail[] = [];

    for (const b of blocks) {
      const blockId = Number(b.id);
      const blockType = b.block_type as BlockType;

      const detail: ContentBlockDetail = {
        id: blockId,
        lessonId: Number(b.lesson_id),
        blockType,
        orderNumber: b.order_number,
        isRequired: b.is_required,
      };

      if (blockType === "TEXT") {
        const [row] = await query<{
          title: string | null;
          body: string;
          locale: string;
        }>(
          `SELECT title, body, locale FROM text_blocks WHERE content_block_id = $1`,
          [blockId],
        );
        if (row) detail.text = row;
      } else if (["IMAGE", "VIDEO", "AUDIO", "PDF"].includes(blockType)) {
        const [row] = await query<{
          media_type: string;
          title: string | null;
          description: string | null;
          file_url: string;
          mime_type: string | null;
          thumbnail_url: string | null;
          duration_seconds: number | null;
        }>(
          `SELECT media_type, title, description, file_url, mime_type, thumbnail_url, duration_seconds
           FROM media_blocks WHERE content_block_id = $1`,
          [blockId],
        );
        if (row) {
          detail.media = {
            mediaType: row.media_type as "IMAGE" | "VIDEO" | "AUDIO" | "PDF",
            title: row.title,
            description: row.description,
            fileUrl: row.file_url,
            mimeType: row.mime_type,
            thumbnailUrl: row.thumbnail_url,
            durationSeconds: row.duration_seconds,
          };
        }
      } else if (blockType === "FLASHCARD") {
        const [ib] = await query<{ id: number; title: string | null }>(
          `SELECT id, title FROM interactive_blocks WHERE content_block_id = $1`,
          [blockId],
        );
        if (ib) {
          const items = await query<{
            front_text: string | null;
            back_text: string | null;
            order_number: number;
          }>(
            `SELECT front_text, back_text, order_number
             FROM interactive_items
             WHERE interactive_block_id = $1
             ORDER BY order_number ASC`,
            [Number(ib.id)],
          );
          detail.flashcards = {
            title: ib.title,
            items: items.map((i) => ({
              frontText: i.front_text ?? "",
              backText: i.back_text ?? "",
              orderNumber: i.order_number,
            })),
          };
        }
      } else if (blockType === "TABS") {
        const [ib] = await query<{ id: number; title: string | null }>(
          `SELECT id, title FROM interactive_blocks WHERE content_block_id = $1`,
          [blockId],
        );
        if (ib) {
          const items = await query<{
            tab_title: string | null;
            tab_content: string | null;
            order_number: number;
          }>(
            `SELECT tab_title, tab_content, order_number
             FROM interactive_items
             WHERE interactive_block_id = $1
             ORDER BY order_number ASC`,
            [Number(ib.id)],
          );
          detail.tabs = {
            title: ib.title,
            items: items.map((i) => ({
              tabTitle: i.tab_title ?? "",
              tabContent: i.tab_content ?? "",
              orderNumber: i.order_number,
            })),
          };
        }
      }

      result.push(detail);
    }

    return result;
  }

  async create(input: CreateBlockInput): Promise<{ id: number }> {
    let orderNumber = input.orderNumber;
    if (orderNumber === undefined) {
      const [max] = await query<{ max: string | null }>(
        `SELECT MAX(order_number)::text AS max FROM content_blocks WHERE lesson_id = $1`,
        [input.lessonId],
      );
      orderNumber = Number(max?.max ?? 0) + 1;
    } else {
      // Insertar en una posición específica: desplazar los demás
      await query(
        `UPDATE content_blocks SET order_number = order_number + 1
         WHERE lesson_id = $1 AND order_number >= $2`,
        [input.lessonId, orderNumber],
      );
    }

    const [row] = await query<{ id: number }>(
      `INSERT INTO content_blocks (lesson_id, block_type, order_number, is_required)
       VALUES ($1, $2, $3, TRUE)
       RETURNING id`,
      [input.lessonId, input.blockType, orderNumber],
    );

    // Crear la fila dependiente según el tipo
    if (input.blockType === "TEXT") {
      await query(
        `INSERT INTO text_blocks (content_block_id, body, locale)
         VALUES ($1, '', 'es')`,
        [Number(row.id)],
      );
    } else if (["IMAGE", "VIDEO", "AUDIO", "PDF"].includes(input.blockType)) {
      await query(
        `INSERT INTO media_blocks (content_block_id, media_type, file_url)
         VALUES ($1, $2, '')`,
        [Number(row.id), input.blockType],
      );
    } else if (input.blockType === "FLASHCARD" || input.blockType === "TABS") {
      await query(
        `INSERT INTO interactive_blocks (content_block_id, interactive_type)
         VALUES ($1, $2)`,
        [
          Number(row.id),
          input.blockType === "FLASHCARD" ? "FLASHCARD" : "TABS",
        ],
      );
    }

    return { id: Number(row.id) };
  }

  async delete(blockId: number): Promise<void> {
    // Cascada manual (porque no tenemos FK en cascada)
    await query(`DELETE FROM text_blocks WHERE content_block_id = $1`, [
      blockId,
    ]);
    await query(`DELETE FROM media_blocks WHERE content_block_id = $1`, [
      blockId,
    ]);
    await query(
      `DELETE FROM interactive_items WHERE interactive_block_id IN (
         SELECT id FROM interactive_blocks WHERE content_block_id = $1
       )`,
      [blockId],
    );
    await query(`DELETE FROM interactive_blocks WHERE content_block_id = $1`, [
      blockId,
    ]);
    await query(`DELETE FROM content_blocks WHERE id = $1`, [blockId]);

    // Reordenar
    await query(
      `WITH ordered AS (
         SELECT id, ROW_NUMBER() OVER (PARTITION BY lesson_id ORDER BY order_number) AS new_order
         FROM content_blocks
       )
       UPDATE content_blocks cb SET order_number = o.new_order
       FROM ordered o WHERE cb.id = o.id`,
      [],
    );
  }

  async reorder(lessonId: number, orderedIds: number[]): Promise<void> {
    for (let i = 0; i < orderedIds.length; i++) {
      await query(
        `UPDATE content_blocks SET order_number = $2 
         WHERE id = $1 AND lesson_id = $3`,
        [orderedIds[i], i + 1, lessonId],
      );
    }
  }

  async updateText(input: UpdateTextBlockInput): Promise<void> {
    await query(
      `UPDATE text_blocks 
       SET title = $2, body = $3, locale = COALESCE($4, locale), updated_at = NOW()
       WHERE content_block_id = $1`,
      [input.blockId, input.title ?? null, input.body, input.locale ?? null],
    );
  }

  async updateMedia(input: UpdateMediaBlockInput): Promise<void> {
    await query(
      `UPDATE media_blocks 
       SET media_type = $2, title = $3, description = $4, file_url = $5,
           mime_type = $6, thumbnail_url = $7, duration_seconds = $8,
           updated_at = NOW()
       WHERE content_block_id = $1`,
      [
        input.blockId,
        input.mediaType,
        input.title ?? null,
        input.description ?? null,
        input.fileUrl,
        input.mimeType ?? null,
        input.thumbnailUrl ?? null,
        input.durationSeconds ?? null,
      ],
    );
  }

  async updateFlashcards(input: UpdateFlashcardsBlockInput): Promise<void> {
    const [ib] = await query<{ id: number }>(
      `SELECT id FROM interactive_blocks WHERE content_block_id = $1`,
      [input.blockId],
    );
    if (!ib) throw new NotFoundError("Bloque interactivo no encontrado");

    const interactiveBlockId = Number(ib.id);

    await query(
      `UPDATE interactive_blocks SET title = $2, updated_at = NOW() WHERE id = $1`,
      [interactiveBlockId, input.title ?? null],
    );

    await query(
      `DELETE FROM interactive_items WHERE interactive_block_id = $1`,
      [interactiveBlockId],
    );

    for (let i = 0; i < input.items.length; i++) {
      const item = input.items[i];
      await query(
        `INSERT INTO interactive_items 
           (interactive_block_id, front_text, back_text, order_number)
         VALUES ($1, $2, $3, $4)`,
        [interactiveBlockId, item.frontText, item.backText, i + 1],
      );
    }
  }

  async updateTabs(input: UpdateTabsBlockInput): Promise<void> {
    const [ib] = await query<{ id: number }>(
      `SELECT id FROM interactive_blocks WHERE content_block_id = $1`,
      [input.blockId],
    );
    if (!ib) throw new NotFoundError("Bloque interactivo no encontrado");

    const interactiveBlockId = Number(ib.id);

    await query(
      `UPDATE interactive_blocks SET title = $2, updated_at = NOW() WHERE id = $1`,
      [interactiveBlockId, input.title ?? null],
    );

    await query(
      `DELETE FROM interactive_items WHERE interactive_block_id = $1`,
      [interactiveBlockId],
    );

    for (let i = 0; i < input.items.length; i++) {
      const item = input.items[i];
      await query(
        `INSERT INTO interactive_items 
           (interactive_block_id, tab_title, tab_content, order_number)
         VALUES ($1, $2, $3, $4)`,
        [interactiveBlockId, item.tabTitle, item.tabContent, i + 1],
      );
    }
  }
}
