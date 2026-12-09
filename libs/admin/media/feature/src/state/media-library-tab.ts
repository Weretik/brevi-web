/** The old tabs of «Медіатека» are menu items now (CAT-020, 2026-12-09). */
export const MEDIA_PASSPORTS_PATH = '/media/passports';

/** Where an old `/media?tab=passports` link goes; null for the photo library itself. */
export function oldMediaTabTarget(search: string): string | null {
  return new URLSearchParams(search).get('tab') === 'passports' ? MEDIA_PASSPORTS_PATH : null;
}
