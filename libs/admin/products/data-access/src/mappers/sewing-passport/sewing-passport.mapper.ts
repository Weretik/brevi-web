import { passportLinkReasons } from '@admin/products/model';

import type {
  AutoLinkSewingPassportsBody,
  PassportLinkReportResponse,
  SewingPassportResponse,
} from '../../contracts/sewing-passport/sewing-passport.dto';
import type {
  PassportFileToLink,
  PassportLinkReason,
  PassportLinkReport,
  PassportLinkStatus,
  SewingPassport,
} from '@admin/products/model';

export function mapSewingPassport(value: SewingPassportResponse): SewingPassport {
  return {
    productId: value.productId,
    mediaFileId: value.mediaFileId,
    fileName: value.fileName,
    publicUrl: value.publicUrl,
    contentUrl: value.contentUrl,
    pageCount: value.pageCount,
    missing: value.missing,
  };
}

/** A reason this Admin does not know yet becomes null, so the screen says the general text. */
const reasonOf = (value: string | null): PassportLinkReason | null =>
  (passportLinkReasons as readonly string[]).includes(value ?? '')
    ? (value as PassportLinkReason)
    : null;

export function mapPassportLinkReport(value: PassportLinkReportResponse): PassportLinkReport {
  return {
    files: value.files.map((file) => ({
      mediaFileId: file.mediaFileId,
      fileName: file.fileName,
      status: file.status as PassportLinkStatus,
      reason: reasonOf(file.reason),
      productId: file.productId,
      modelCode: file.modelCode,
      modelName: file.modelName,
    })),
    linked: value.linked,
    alreadyLinked: value.alreadyLinked,
    notMatched: value.notMatched,
  };
}

/** Auto-link never replaces another model's passport from the bulk drop (CAT-020 R-05). */
export function autoLinkSewingPassportsBody(
  files: readonly PassportFileToLink[],
): AutoLinkSewingPassportsBody {
  return {
    files: files.map((file) => ({ mediaFileId: file.id, fileName: file.fileName })),
    replaceExisting: false,
  };
}
