import { PRODUCTION_FILE_MAX_BYTES } from '../../../entities/orders/production-tracking';

import type { ProductionFileKind } from '../../../entities/orders/production-tracking';

/** A file picked in the create form; it is uploaded after the order exists. */
export interface PendingUpload {
  key: string;
  /** The position of the item in the created order, or null for the order itself. */
  itemIndex: number | null;
  kind: ProductionFileKind;
  file: File;
}

/** Why a file cannot be attached, or null. */
export function pendingFileError(file: File): string | null {
  if (file.size === 0) return `Файл «${file.name}» порожній.`;
  if (file.size > PRODUCTION_FILE_MAX_BYTES) return `Файл «${file.name}» більший за 100 МБ.`;
  return null;
}

interface FileLine {
  include: boolean;
  optionId: number | null;
  sizeFiles: readonly File[];
  extraFiles: readonly File[];
}

/**
 * What to upload after the create: «Розміри» and other files of each item added to the task (items keep
 * the order they were added in) and «Інші документи» of the order.
 */
export function planUploads(
  lines: readonly FileLine[],
  extraFiles: readonly File[],
): PendingUpload[] {
  const sent = lines.filter((line) => line.include && line.optionId !== null);
  return [
    ...sent.flatMap((line, itemIndex) =>
      line.sizeFiles.map((file, n) => ({
        key: `sizes-${itemIndex}-${n}`,
        itemIndex,
        kind: 'Sizes' as const,
        file,
      })),
    ),
    ...sent.flatMap((line, itemIndex) =>
      line.extraFiles.map((file, n) => ({
        key: `item-extra-${itemIndex}-${n}`,
        itemIndex,
        kind: 'Extra' as const,
        file,
      })),
    ),
    ...extraFiles.map((file, n) => ({
      key: `extra-${n}`,
      itemIndex: null,
      kind: 'Extra' as const,
      file,
    })),
  ];
}
