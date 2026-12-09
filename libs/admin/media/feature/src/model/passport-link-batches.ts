import type { PassportFileToLink, PassportLinkReport } from '@admin/products/model';

/** The backend links at most 200 files per request (CAT-020 R-09). */
export const PASSPORT_LINK_BATCH_SIZE = 200;

export function passportLinkBatches(
  files: readonly PassportFileToLink[],
  size = PASSPORT_LINK_BATCH_SIZE,
): PassportFileToLink[][] {
  const batches: PassportFileToLink[][] = [];
  for (let start = 0; start < files.length; start += size)
    batches.push(files.slice(start, start + size));
  return batches;
}

/** One report for one drop, whatever the number of requests. */
export function mergePassportLinkReports(
  reports: readonly PassportLinkReport[],
): PassportLinkReport {
  return {
    files: reports.flatMap((report) => report.files),
    linked: reports.reduce((sum, report) => sum + report.linked, 0),
    alreadyLinked: reports.reduce((sum, report) => sum + report.alreadyLinked, 0),
    notMatched: reports.reduce((sum, report) => sum + report.notMatched, 0),
  };
}
