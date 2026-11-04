import type {
  ContentBlockDetail,
  BlockType,
  TextBlockData,
  MediaBlockData,
  FlashcardsBlockData,
  TabsBlockData,
} from "@core/domain/entities/ContentBlock.js";

export interface CreateBlockInput {
  lessonId: number;
  blockType: BlockType;
  orderNumber?: number;
}

export interface UpdateTextBlockInput {
  blockId: number;
  title?: string;
  body: string;
  locale?: string;
}

export interface UpdateMediaBlockInput {
  blockId: number;
  mediaType: "IMAGE" | "VIDEO" | "AUDIO" | "PDF";
  title?: string;
  description?: string;
  fileUrl: string;
  mimeType?: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
}

export interface UpdateFlashcardsBlockInput {
  blockId: number;
  title?: string;
  items: Array<{ frontText: string; backText: string }>;
}

export interface UpdateTabsBlockInput {
  blockId: number;
  title?: string;
  items: Array<{ tabTitle: string; tabContent: string }>;
}

export interface ContentBlockRepository {
  findByLesson(lessonId: number): Promise<ContentBlockDetail[]>;
  create(input: CreateBlockInput): Promise<{ id: number }>;
  delete(blockId: number): Promise<void>;
  reorder(lessonId: number, orderedIds: number[]): Promise<void>;

  updateText(input: UpdateTextBlockInput): Promise<void>;
  updateMedia(input: UpdateMediaBlockInput): Promise<void>;
  updateFlashcards(input: UpdateFlashcardsBlockInput): Promise<void>;
  updateTabs(input: UpdateTabsBlockInput): Promise<void>;
}
