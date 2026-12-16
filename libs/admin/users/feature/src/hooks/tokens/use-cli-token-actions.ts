import {
  useCreateMyAccessTokenMutation,
  useRevokeMyAccessTokenMutation,
} from '@admin/users/data-access';
import { useState } from 'react';

import { getTokenErrorMessage } from '../../errors/token-error-message';

import type { AccessToken, CreateAccessTokenInput, CreatedAccessToken } from '@admin/users/model';

/** «Токени CLI» in «Мій кабінет»: create (the token is shown once) and revoke with a confirmation. */
export function useCliTokenActions() {
  const [createToken, createState] = useCreateMyAccessTokenMutation();
  const [revokeToken, revokeState] = useRevokeMyAccessTokenMutation();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [created, setCreated] = useState<CreatedAccessToken | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<AccessToken | null>(null);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setIsCreateOpen(false);
    setRevokeTarget(null);
    setError(null);
  };

  const openCreate = () => {
    setError(null);
    setIsCreateOpen(true);
  };

  const requestRevoke = (token: AccessToken) => {
    setError(null);
    setRevokeTarget(token);
  };

  const submitCreate = async (input: CreateAccessTokenInput): Promise<boolean> => {
    try {
      setCreated(await createToken(input).unwrap());
      setError(null);
      return true;
    } catch (createError) {
      setError(getTokenErrorMessage(createError));
      return false;
    }
  };

  const confirmRevoke = async () => {
    if (!revokeTarget) return;
    try {
      await revokeToken(revokeTarget.id).unwrap();
      close();
    } catch (revokeError) {
      setError(getTokenErrorMessage(revokeError));
    }
  };

  return {
    close,
    closeCreated: () => setCreated(null),
    confirmRevoke,
    created,
    creating: createState.isLoading,
    error,
    isCreateOpen,
    openCreate,
    requestRevoke,
    revokeTarget,
    revoking: revokeState.isLoading,
    submitCreate,
  };
}
