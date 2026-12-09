import { adminApi, apiCall, apiClient, toAdminApiError } from '@admin/shared/api-client';

import {
  autoLinkSewingPassportsBody,
  mapPassportLinkReport,
  mapSewingPassport,
} from '../../mappers/sewing-passport/sewing-passport.mapper';
import {
  parsePassportLinkReport,
  parseSewingPassport,
} from '../../validators/sewing-passport/validate-sewing-passport';
import { productErrorMessages } from '../base/product-api.shared';

import type { PassportFileToLink, PassportLinkReport, SewingPassport } from '@admin/products/model';

const tag = 'Product' as const;
const passportTag = (id: number) => ({ type: tag, id: `passport-${id}` });
/** Every passport read; auto-link may change any of them. */
const passportsTag = { type: tag, id: 'PASSPORTS' };
const toSewingPassport = (value: unknown) => mapSewingPassport(parseSewingPassport(value));
const toError = (error: unknown) => toAdminApiError(error, productErrorMessages);

/** A changed passport changes the card, the «Без паспорта» chip and the list marks. */
const afterChange = (id: number) => [passportTag(id), { type: tag, id }, { type: tag, id: 'LIST' }];

/** The PDF passport of a sewing model (CAT-020): read, attach or replace, remove, and link by file names. */
export const sewingPassportApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    getSewingPassport: build.query<SewingPassport, number>({
      queryFn: (id, { signal }) =>
        apiCall(
          apiClient.GET('/api/v1/products/{id}/passport', { params: { path: { id } }, signal }),
          toSewingPassport,
          toError,
        ),
      providesTags: (_result, _error, id) => [passportTag(id), passportsTag],
    }),
    attachSewingPassport: build.mutation<
      SewingPassport,
      { productId: number; mediaFileId: number }
    >({
      queryFn: ({ productId, mediaFileId }, { signal }) =>
        apiCall(
          apiClient.PUT('/api/v1/products/{id}/passport', {
            params: { path: { id: productId } },
            body: { mediaFileId },
            signal,
          }),
          toSewingPassport,
          toError,
        ),
      invalidatesTags: (_result, error, { productId }) => (error ? [] : afterChange(productId)),
    }),
    removeSewingPassport: build.mutation<SewingPassport, number>({
      queryFn: (id, { signal }) =>
        apiCall(
          apiClient.DELETE('/api/v1/products/{id}/passport', { params: { path: { id } }, signal }),
          toSewingPassport,
          toError,
        ),
      invalidatesTags: (_result, error, id) => (error ? [] : afterChange(id)),
    }),
    autoLinkSewingPassports: build.mutation<PassportLinkReport, readonly PassportFileToLink[]>({
      queryFn: (files, { signal }) =>
        apiCall(
          apiClient.POST('/api/v1/products/passports/auto-link', {
            body: autoLinkSewingPassportsBody(files),
            signal,
          }),
          (value: unknown) => mapPassportLinkReport(parsePassportLinkReport(value)),
          toError,
        ),
      invalidatesTags: (result, error) =>
        error || !result || result.linked === 0 ? [] : [passportsTag, { type: tag, id: 'LIST' }],
    }),
  }),
});

export const {
  useGetSewingPassportQuery,
  useAttachSewingPassportMutation,
  useRemoveSewingPassportMutation,
  useAutoLinkSewingPassportsMutation,
} = sewingPassportApi;
