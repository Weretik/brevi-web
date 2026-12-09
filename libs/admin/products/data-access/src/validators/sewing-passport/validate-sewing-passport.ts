import { passportLinkStatuses } from '@admin/products/model';

import { entries, record } from '../base/response-validation';

import type {
  PassportLinkReportResponse,
  SewingPassportResponse,
} from '../../contracts/sewing-passport/sewing-passport.dto';

const isText = (value: unknown) => value === null || typeof value === 'string';
const isId = (value: unknown) => Number.isInteger(value) && (value as number) > 0;
const isOptionalId = (value: unknown) => value === null || isId(value);
const isCount = (value: unknown) => Number.isInteger(value) && (value as number) >= 0;

export function parseSewingPassport(value: unknown): SewingPassportResponse {
  const row = record(value);
  if (
    !isId(row['productId']) ||
    !isOptionalId(row['mediaFileId']) ||
    !isText(row['fileName']) ||
    !isText(row['publicUrl']) ||
    !isText(row['contentUrl']) ||
    !(row['pageCount'] === null || isId(row['pageCount'])) ||
    typeof row['missing'] !== 'boolean'
  )
    throw new Error('Некоректна відповідь паспорта моделі.');
  return value as SewingPassportResponse;
}

function validResult(value: unknown): boolean {
  const row = record(value);
  return (
    isId(row['mediaFileId']) &&
    typeof row['fileName'] === 'string' &&
    (passportLinkStatuses as readonly unknown[]).includes(row['status']) &&
    isText(row['reason']) &&
    isOptionalId(row['productId']) &&
    isText(row['modelCode']) &&
    isText(row['modelName'])
  );
}

export function parsePassportLinkReport(value: unknown): PassportLinkReportResponse {
  const report = record(value);
  if (
    !entries(report['files'], validResult) ||
    !isCount(report['linked']) ||
    !isCount(report['alreadyLinked']) ||
    !isCount(report['notMatched'])
  )
    throw new Error('Некоректна відповідь прив’язки паспортів.');
  return value as PassportLinkReportResponse;
}
