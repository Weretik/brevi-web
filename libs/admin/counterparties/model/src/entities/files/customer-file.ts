/** A file of a client card (CP-003): any type, up to 100 MB, kept on the Brevi CDN. */
export interface CustomerFile {
  readonly publicId: string;
  readonly name: string;
  readonly contentType: string;
  readonly bytes: number;
  readonly uploadedAt: string;
  readonly uploadedById: number;
  readonly uploadedByName: string;
}

/** The server's limit of one file. */
export const customerFileMaxBytes = 100 * 1024 * 1024;
