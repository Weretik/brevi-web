/**
 * The PDF passport of a sewing model (CAT-020): drawings, measurements and sewing instructions. The PDF is a document
 * of the library; the model keeps only its id. `mediaFileId` is null when the model has none.
 */
export interface SewingPassport {
  productId: number;
  mediaFileId: number | null;
  fileName: string | null;
  /** CDN address; the Admin reads the bytes through `contentUrl` (the CDN sends no CORS headers). */
  publicUrl: string | null;
  contentUrl: string | null;
  pageCount: number | null;
  /** The library file is gone; the model still points to it. */
  missing: boolean;
}

/** A library PDF to link by the site article numbers in its name. */
export interface PassportFileToLink {
  id: number;
  fileName: string;
}
