export type FileType = "text" | "image" | "pdf" | "code" | "other";

export interface FileItem {
  id: string;
  name: string;
  content?: string;
  url?: string;
  type: FileType;
  size: number;
  createdAt: number;
  tags?: string[];
  shared?: boolean;
  shareId?: string;
}
