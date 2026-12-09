export const MEDIA_ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
/** Same limit as the backend setting MediaUpload:MaxFileSizeBytes. */
export const MEDIA_MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;
/** PDF passports of sewing models (CAT-020); same limit as MediaUpload:MaxDocumentSizeBytes. */
export const MEDIA_DOCUMENT_TYPES = ['application/pdf'] as const;
export const MEDIA_MAX_DOCUMENT_SIZE_BYTES = 20 * 1024 * 1024;
export const MEDIA_FILE_NAME_MAX_LENGTH = 255;

/** A photo of «Фото» or a PDF document of «Паспорти моделей» (CAT-020). */
export type MediaFileKind = 'photo' | 'document';
export const MEDIA_ALT_MAX_LENGTH = 300;

export interface MediaFile {
  id: number;
  fileName: string;
  alt: string | null;
  /** Null when the photo is not in any folder. */
  folderId: number | null;
  publicUrl: string;
  /** WebP preview (480 px); null for small photos and until the nightly sync makes it. */
  thumbnailUrl: string | null;
  contentType: string;
  sizeInBytes: number;
  width: number | null;
  height: number | null;
  createdAt: string;
  kind: MediaFileKind;
  /** Pages of a PDF; null for a photo or a PDF the server could not read. */
  pageCount: number | null;
  /** API path that streams a document's bytes with the session; null for a photo. */
  contentUrl: string | null;
}

/** The answer to an upload: a PDF uploaded again under a name already in its folder replaced that document (R-14). */
export interface UploadedMediaFile extends MediaFile {
  replaced: boolean;
}

export interface MediaFilePage {
  items: MediaFile[];
  total: number;
  page: number;
  pageSize: number;
}

/** A place that uses the photo, for example a product. */
export interface MediaUsage {
  area: string;
  ownerId: number;
  title: string;
}

export interface MediaFileDetail {
  file: MediaFile;
  usages: MediaUsage[];
}

export interface MediaFileDraft {
  fileName: string;
  alt: string;
  folderId: number | null;
}

export interface MediaFileQuery {
  kind: MediaFileKind;
  folderId: number | null;
  includeSubfolders: boolean;
  search: string;
  page: number;
  pageSize: number;
}
