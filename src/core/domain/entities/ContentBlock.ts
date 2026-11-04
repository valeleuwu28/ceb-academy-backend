export type BlockType =
  | "TEXT"
  | "IMAGE"
  | "VIDEO"
  | "AUDIO"
  | "PDF"
  | "FLASHCARD"
  | "TABS";

export interface BaseBlock {
  id: number;
  lessonId: number;
  blockType: BlockType;
  orderNumber: number;
  isRequired: boolean;
}

export interface TextBlockData {
  title: string | null;
  body: string;
  locale: string;
}

export interface MediaBlockData {
  mediaType: "IMAGE" | "VIDEO" | "AUDIO" | "PDF";
  title: string | null;
  description: string | null;
  fileUrl: string;
  mimeType: string | null;
  thumbnailUrl: string | null;
  durationSeconds: number | null;
}

export interface FlashcardItem {
  frontText: string;
  backText: string;
  orderNumber: number;
}

export interface TabItem {
  tabTitle: string;
  tabContent: string;
  orderNumber: number;
}

export interface FlashcardsBlockData {
  title: string | null;
  items: FlashcardItem[];
}

export interface TabsBlockData {
  title: string | null;
  items: TabItem[];
}

export interface ContentBlockDetail extends BaseBlock {
  text?: TextBlockData;
  media?: MediaBlockData;
  flashcards?: FlashcardsBlockData;
  tabs?: TabsBlockData;
}
