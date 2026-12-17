import { adminApi, apiCall, apiClient } from '@admin/shared/api-client';

import { mapAccessTokens, mapCreatedAccessToken } from '../mappers/access-token.mapper';

import type { components } from '@admin/shared/contracts';
import type { AccessToken, CreateAccessTokenInput, CreatedAccessToken } from '@admin/users/model';

type CreateAccessTokenBody = components['schemas']['CreateAccessTokenRequest'];

/** CLI tokens (BreviERP CLI-001): own ones in «Мій кабінет», anyone's for the director. */
export const accessTokensApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    getMyAccessTokens: build.query<AccessToken[], void>({
      queryFn: (_arg, { signal }) =>
        apiCall(apiClient.GET('/api/profile/access-tokens', { signal }), mapAccessTokens),
      providesTags: ['AccessToken'],
    }),
    createMyAccessToken: build.mutation<CreatedAccessToken, CreateAccessTokenInput>({
      queryFn: ({ name, lifetimeDays }, { signal }) =>
        apiCall(
          apiClient.POST('/api/profile/access-tokens', {
            body: { name: name.trim(), lifetimeDays } satisfies CreateAccessTokenBody,
            signal,
          }),
          mapCreatedAccessToken,
        ),
      invalidatesTags: ['AccessToken'],
    }),
    revokeMyAccessToken: build.mutation<void, string>({
      queryFn: (id, { signal }) =>
        apiCall(
          apiClient.DELETE('/api/profile/access-tokens/{id}', { params: { path: { id } }, signal }),
        ),
      invalidatesTags: ['AccessToken'],
    }),
    getStaffAccessTokens: build.query<AccessToken[], number>({
      queryFn: (userId, { signal }) =>
        apiCall(
          apiClient.GET('/api/admin/users/{userId}/access-tokens', {
            params: { path: { userId } },
            signal,
          }),
          mapAccessTokens,
        ),
      providesTags: ['AccessToken'],
    }),
    revokeStaffAccessToken: build.mutation<void, { userId: number; tokenId: string }>({
      queryFn: ({ userId, tokenId }, { signal }) =>
        apiCall(
          apiClient.DELETE('/api/admin/users/{userId}/access-tokens/{tokenId}', {
            params: { path: { userId, tokenId } },
            signal,
          }),
        ),
      invalidatesTags: ['AccessToken'],
    }),
  }),
});

export const {
  useCreateMyAccessTokenMutation,
  useGetMyAccessTokensQuery,
  useGetStaffAccessTokensQuery,
  useRevokeMyAccessTokenMutation,
  useRevokeStaffAccessTokenMutation,
} = accessTokensApi;
